"""Hook UserPromptSubmit do Will Labs AI Studio: avisa quando a sessão está pesada.

Lê o uso de tokens da última resposta no transcript (input + cache) e compara com a janela de contexto.
Avisa uma vez por faixa e por sessão: >=55% (compactar ou encerrar em breve), >=70% (encerrar com handoff).
Também avisa depois de muitas mensagens do usuário. Nunca bloqueia o prompt; qualquer erro é ignorado.
Janela: WILL_CONTEXT_WINDOW, CLAUDE_CODE_MAX_CONTEXT_TOKENS, ou 200000; se o uso já passou disso
(modelo com janela de 1M), usa 1000000.
"""
import json, os, sys, tempfile
from pathlib import Path
try:
    if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

WARN, CLOSE, MANY_TURNS = 0.55, 0.70, 60


def window(used=0):
    for name in ('WILL_CONTEXT_WINDOW', 'CLAUDE_CODE_MAX_CONTEXT_TOKENS'):
        try:
            value = int(os.environ.get(name, '').lower().replace('k', '000'))
            if value > 0: return value
        except ValueError:
            pass
    return 1000000 if used > 200000 else 200000


def read_usage(transcript):
    used, user_turns = 0, 0
    with open(transcript, encoding='utf-8') as handle:
        for line in handle:
            try: entry = json.loads(line)
            except ValueError: continue
            if entry.get('type') == 'user' and not entry.get('isMeta') and isinstance(entry.get('message', {}).get('content'), str):
                user_turns += 1
            usage = (entry.get('message') or {}).get('usage') if entry.get('type') == 'assistant' else None
            if usage:
                used = usage.get('input_tokens', 0) + usage.get('cache_read_input_tokens', 0) + usage.get('cache_creation_input_tokens', 0)
    return used, user_turns


def main():
    data = json.load(sys.stdin)
    transcript = data.get('transcript_path')
    if not transcript or not Path(transcript).is_file(): return
    used, turns = read_usage(transcript)
    ratio = used / window(used)
    state_file = Path(tempfile.gettempdir()) / f"will-brain-{data.get('session_id', 'x')}.json"
    try: state = json.loads(state_file.read_text(encoding='utf-8'))
    except (OSError, ValueError): state = {}
    level = 'close' if ratio >= CLOSE else 'warn' if ratio >= WARN else 'turns' if turns >= MANY_TURNS else None
    if not level or state.get(level): return
    state[level] = True
    try: state_file.write_text(json.dumps(state), encoding='utf-8')
    except OSError: pass
    pct = f'{ratio:.0%}'
    if level == 'close':
        user = f'Sessão com cerca de {pct} do contexto. Recomendo encerrar e continuar numa sessão nova com o prompt de continuação que o Claude vai preparar.'
        agent = (f'Context is about {pct}. Finish the current step, then tell the user to start a new session and give a ready-to-paste '
                 'continuation prompt (will-brain/references/prompts.md section 3) with the recommended model and effort. Do not start new large work here.')
    elif level == 'warn':
        user = f'Sessão com cerca de {pct} do contexto: a compactação automática entra em breve. Para tarefas novas e não relacionadas, prefira uma sessão nova.'
        agent = (f'Context is about {pct}. Avoid reading large files, delegate wide searches to will-explorer, keep outputs short, and if the user '
                 'is starting an unrelated task recommend a new session with a continuation prompt.')
    else:
        user = f'Esta sessão já tem {turns} mensagens. Se o assunto mudou, uma sessão nova fica mais barata e mais precisa.'
        agent = f'The session has {turns} user messages. If this request is unrelated to the current task, recommend a new session with a continuation prompt.'
    print(json.dumps({'systemMessage': user, 'hookSpecificOutput': {'hookEventName': 'UserPromptSubmit', 'additionalContext': agent}}, ensure_ascii=False))


if __name__ == '__main__':
    try: main()
    except Exception:
        pass
