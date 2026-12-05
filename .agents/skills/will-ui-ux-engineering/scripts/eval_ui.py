"""Deterministic policy evals. Does not measure agent behavior or hosted integrations."""
import json
from pathlib import Path
import sys
from will_ui import decide

def run():
    cases=json.loads((Path(__file__).resolve().parents[1]/'references/evals.json').read_text(encoding='utf-8'))
    results=[]
    for case in cases:
        actual=decide(**case['input'])
        passed=actual['decision']==case['expected']
        if case['input'].get('breaking'):passed=passed and actual['status']=='pending-approval'
        if case['input'].get('offline') and actual['status']=='ready':passed=passed and actual['referenceMode']=='local/offline'
        results.append({'id':case['id'],'passed':passed,'decision':actual['decision']})
    print(json.dumps({'kind':'deterministic-policy','passed':sum(item['passed'] for item in results),'total':len(results),'results':results,'limits':'Model-dependent behavior, external services and browser capabilities are verified separately; these are not end-to-end integration claims.'},indent=2))
    return 0 if all(item['passed'] for item in results) else 1
if __name__=='__main__':sys.exit(run())
