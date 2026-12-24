"""Conservative, lock-bound tooling classification; no dependencies or package execution."""
from collections import deque
import hashlib
import json
import posixpath
import re


def file_hash(path):
    return hashlib.sha256(path.read_text(encoding='utf-8-sig').replace('\r\n', '\n').encode('utf-8')).hexdigest()


def scoped(root, name):
    path = (root / name).resolve()
    if not path.is_relative_to(root.resolve()):
        raise ValueError('Review path escapes project: ' + name)
    return path


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def scalar(text):
    text = text.strip()
    if text.startswith("'") and text.endswith("'"):
        return text[1:-1].replace("''", "'")
    if text.startswith('"'):
        return json.loads(text)
    if not text or text[0] in '*&!{[' or ' #' in text:
        raise ValueError('Unsupported lock scalar; tooling classification stays blocked')
    return text


PAIR = re.compile(r"^( *)(?:'((?:[^']|'')+)'|\"([^\"]+)\"|([^:\s][^:]*)):\s*(.*)$")


def package(node):
    return node.split('(', 1)[0].rsplit('@', 1)[0]


def pnpm_graph(path):
    """Read only the PNPM 9 mapping subset needed for resolved dependency edges."""
    graph, package_keys = {}, []
    section = node = group = dependency = None
    version = None
    for line in path.read_text(encoding='utf-8-sig').splitlines():
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        match = PAIR.match(line)
        if not match:
            if section in ('importers', 'snapshots') and group in ('dependencies', 'devDependencies', 'optionalDependencies'):
                raise ValueError('Unsupported dependency mapping in PNPM lock')
            continue
        spaces, single, double, plain, value = match.groups()
        key = single.replace("''", "'") if single else double or plain
        depth = len(spaces)
        if depth == 0:
            section, node, group, dependency = key, None, None, None
            if key == 'lockfileVersion':
                version = scalar(value)
            continue
        if section == 'packages' and depth == 2:
            package_keys.append(key)
        if section not in ('snapshots', 'importers'):
            continue
        if depth == 2:
            node = key if section == 'snapshots' else 'importer:' + key
            graph.setdefault(node, [])
            group = dependency = None
        elif depth == 4:
            group = key
            dependency = None
        elif group in ('dependencies', 'devDependencies', 'optionalDependencies'):
            if depth == 6:
                dependency = key
                if section == 'snapshots':
                    graph[node].append((key, scalar(value)))
            elif section == 'importers' and depth == 8 and key == 'version' and dependency:
                graph[node].append((dependency, scalar(value)))
    if version != '9.0' or not graph or not any(not name.startswith('importer:') for name in graph):
        raise ValueError('Tooling review requires a supported PNPM 9 resolved snapshot graph')
    resolved = {}
    for owner, edges in graph.items():
        resolved[owner] = []
        for name, value in edges:
            if value.startswith('link:') and owner.startswith('importer:'):
                target = 'importer:' + posixpath.normpath(posixpath.join(owner[len('importer:'):], value[5:]))
            elif value.startswith('npm:'):
                target = value[4:]
            else:
                target = name + '@' + value
            if target not in graph:
                raise ValueError('Unresolved lock edge: ' + owner + ' -> ' + target)
            resolved[owner].append(target)
    return resolved, [node for node in resolved if node.startswith('importer:')], package_keys


def reachable(graph, roots, blocked=()):
    paths, queue = {}, deque((root, [root]) for root in roots)
    while queue:
        node, path = queue.popleft()
        if node in paths or node in blocked:
            continue
        paths[node] = path
        queue.extend((child, path + [child]) for child in graph.get(node, []))
    return paths


def import_boundary(root, config, manifests):
    names = set()
    reviews = config.get('toolingReviews', [])
    if not isinstance(reviews, list) or not all(isinstance(name, str) and name for name in reviews):
        raise ValueError('toolingReviews must be a list of review file paths')
    for name in reviews:
        review = read(scoped(root, name))
        if not isinstance(review, dict):
            raise ValueError('Review must be an object')
        names.update(item['package'] for item in review.get('roots', []))
    for manifest in manifests:
        for field in ('dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'):
            for alias, spec in manifest.get(field, {}).items():
                if str(spec).startswith('npm:') and spec[4:].rsplit('@', 1)[0] in names:
                    names.add(alias)
    return sorted(names)


def bundle_packages(proof):
    names = set()
    for module in proof['modules']:
        if not isinstance(module, str):
            raise ValueError('Invalid module evidence')
        normalized = '/' + module.replace('\\', '/')
        if '/node_modules/' in normalized:
            part = normalized.rsplit('/node_modules/', 1)[1].split('/')
            names.add('/'.join(part[:2]) if part[0].startswith('@') else part[0])
    for module in proof.get('externalImports', []):
        if not isinstance(module, str):
            raise ValueError('Invalid external import evidence')
        if not module.startswith(('.', '/', '\0', '#')) and not re.search(r'\.(?:js|mjs|css)$', module):
            parts = module.split('/')
            names.add('/'.join(parts[:2]) if parts[0].startswith('@') else parts[0])
    return sorted(names)


def classify(root, config, findings, source_digest, forbidden):
    """A review reclassifies only exact transitive lock records; all findings remain reportable."""
    reviewed, invalid = [], []
    remaining = list(findings)
    reviews = config.get('toolingReviews', [])
    if not isinstance(reviews, list) or not all(isinstance(name, str) and name for name in reviews):
        return remaining, reviewed, [('.will-labs/ui.json', 'toolingReviews must be a list of review file paths')]
    for name in reviews:
        try:
            review = read(scoped(root, name))
            if not isinstance(review, dict):
                raise ValueError('Review must be an object')
            if review.get('schema') != 1 or not all(isinstance(review.get(key), str) and review[key].strip() for key in ('reviewer', 'reason', 'issue')):
                raise ValueError('Missing attributed tooling review')
            lock_name = review.get('lockfile')
            if lock_name != 'pnpm-lock.yaml' or review.get('lockSha256') != file_hash(scoped(root, lock_name)):
                raise ValueError('Lockfile changed; review the resolved chain again')
            inputs = review.get('buildInputs', [])
            if not isinstance(inputs, list) or not inputs or not all(isinstance(item, dict) and item.get('sha256') == file_hash(scoped(root, item['file'])) for item in inputs):
                raise ValueError('Reviewed build inputs changed or are missing')
            proof = read(scoped(root, review['bundleEvidence']))
            if not isinstance(proof, dict):
                raise ValueError('Bundle evidence must be an object')
            if proof.get('schema') != 1 or proof.get('sourceDigest') != source_digest or proof.get('lockSha256') != review['lockSha256']:
                raise ValueError('Bundle evidence is missing or stale; rebuild the current UI')
            if proof.get('generator') != 'vite-module-graph-v1' or not isinstance(proof.get('packages'), list) or not isinstance(proof.get('modules'), list) or not proof['modules'] or not isinstance(proof.get('externalImports'), list):
                raise ValueError('Missing module-level bundle evidence')
            if not any(isinstance(module, str) and any(module.startswith(prefix.rstrip('/') + '/') for prefix in config.get('sourceRoots', ['src', 'apps', 'libs'])) for module in proof['modules']):
                raise ValueError('Bundle evidence has no product source module')
            if sorted(set(proof['packages'])) != bundle_packages(proof):
                raise ValueError('Bundle package summary differs from module evidence')
            specs = review.get('roots', [])
            if not isinstance(specs, list) or not specs or not all(isinstance(item, dict) for item in specs):
                raise ValueError('No exact tooling roots')
            observed = proof.get('toolingMetadata', [])
            if not isinstance(observed, list) or not all(isinstance(item, dict) for item in observed):
                raise ValueError('Invalid tool metadata')
            metadata = {item['package']: item for item in observed}
            for spec in specs:
                pkg, version = spec['package'], spec['version']
                if forbidden(pkg) or not re.fullmatch(r'(?:@[a-z0-9._-]+/)?[a-z0-9._-]+', pkg) or not re.fullmatch(r'\d+\.\d+\.\d+(?:[-+][a-zA-Z0-9.-]+)?', version):
                    raise ValueError('Tooling roots must be exact non-kit packages and versions')
                if not isinstance(spec.get('license'), str) or not spec['license'] or spec['license'] in ('UNKNOWN', 'UNLICENSED') or not isinstance(spec.get('manifestSha256'), str) or not re.fullmatch('[a-f0-9]{64}', spec['manifestSha256']):
                    raise ValueError('Tool license/provenance review missing')
                actual = metadata.get(pkg, {})
                if any(actual.get(key) != spec.get(key) for key in ('package', 'version', 'license', 'manifestSha256')):
                    raise ValueError('Installed tool license or manifest differs from review')
            root_names = {item['package'] for item in specs}
            if any(not isinstance(pkg, str) or forbidden(pkg) or pkg in root_names for pkg in proof['packages']):
                raise ValueError('A forbidden kit or tooling UI is present in the product bundle')
            graph, importers, _ = pnpm_graph(scoped(root, lock_name))
            root_nodes = {node for node in graph if any(node.split('(', 1)[0] == spec['package'] + '@' + spec['version'] for spec in specs)}
            all_paths = reachable(graph, importers)
            if not root_nodes or not root_nodes.issubset(all_paths):
                raise ValueError('Reviewed tools are not reachable in the current lock graph')
            below_tools = reachable(graph, root_nodes)
            bypass_tools = reachable(graph, importers, root_nodes)
            safe = {}
            for item in remaining:
                if item['file'] != lock_name or item['rule'] != 'forbidden-transitive':
                    continue
                candidates = [node for node in graph if not node.startswith('importer:') and package(node) == item['subject']]
                if any(node in below_tools for node in candidates) and any(node not in below_tools or node in bypass_tools for node in candidates):
                    raise ValueError('Shared or ambiguous dependency bypasses reviewed tooling: ' + item['subject'])
                if candidates and all(node in below_tools and node not in bypass_tools for node in candidates):
                    safe[item['fingerprint']] = [below_tools[node] for node in candidates]
            next_remaining = []
            for item in remaining:
                if item['fingerprint'] in safe and item['file'] == lock_name and item['rule'] == 'forbidden-transitive':
                    reviewed.append(dict(item, classification='reviewed-tooling', owner='reviewed tooling', severity='info', review=name, reviewer=review['reviewer'], reason=review['reason'], issue=review['issue'], lockSha256=review['lockSha256'], dependencyPaths=safe[item['fingerprint']], bundleEvidence=review['bundleEvidence'], roots=specs))
                else:
                    next_remaining.append(item)
            remaining = next_remaining
        except (ValueError, KeyError, TypeError, OSError, json.JSONDecodeError) as error:
            invalid.append((name, str(error)))
    return remaining, reviewed, invalid
