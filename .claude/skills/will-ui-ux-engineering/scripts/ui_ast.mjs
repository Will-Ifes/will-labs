import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
const input = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));
const requireProject = createRequire(path.join(input.root, 'package.json'));
const requireTool = createRequire(import.meta.url);
let ts;
for (const load of [() => input.typescript && requireTool(input.typescript), () => requireProject('typescript-ast-parser'), () => requireProject('typescript'), () => requireTool('typescript-ast-parser')]) {
  try { const candidate = load(); if(candidate?.createSourceFile && candidate?.createProgram && candidate?.JsxEmit) { ts=candidate; break; } } catch {}
}
if(!ts)throw new Error('Install the pinned development parser typescript-ast-parser (npm:typescript@5.9.3); native TypeScript 7 may not expose the JS compiler API.');
const hash = text => crypto.createHash('sha256').update(text).digest('hex');
const forbidden = name => input.policy.forbiddenPackages.some(pattern => pattern.endsWith('/*') ? name.startsWith(pattern.slice(0,-1)) : name === pattern || name.startsWith(pattern + '/'));
const findings=[];
const templates=[];
for(const relative of input.files ?? []) {
 const full=path.resolve(input.root,relative);
 const code=fs.readFileSync(full,'utf8');
 const source=ts.createSourceFile(full,code,ts.ScriptTarget.Latest,true,relative.endsWith('x') ? ts.ScriptKind.TSX : undefined);
 if(source.parseDiagnostics.length)throw new Error("Syntax invalid: " + relative);
 const nativeAliases = new Map();
 const factoryNames = new Set(['createElement','h']);
 for(const statement of source.statements) {
  if(ts.isImportDeclaration(statement) && statement.importClause?.namedBindings && ts.isNamedImports(statement.importClause.namedBindings))for(const specifier of statement.importClause.namedBindings.elements)if(['createElement','h'].includes(specifier.propertyName?.text ?? specifier.name.text))factoryNames.add(specifier.name.text);
 }
 function aliases(node){if(ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && ts.isStringLiteralLike(node.initializer) && input.policy.nativeControls.includes(node.initializer.text))nativeAliases.set(node.name.text,node.initializer.text);ts.forEachChild(node,aliases);}
 aliases(source);
 const library=(input.libraryRoots??[]).some(prefix => relative===prefix || relative.startsWith(prefix+'/'));
 const finding=(node,rule,subject)=>findings.push({file:relative,line:source.getLineAndCharacterOfPosition(node.getStart(source)).line+1,rule,subject,fingerprint:hash(relative+'\0'+rule+'\0'+node.getText(source).replace(/\s+/g,' '))});
 const checkImport=(node,name)=>{
  if((input.toolingImports ?? []).some(pkg => name === pkg || name.startsWith(pkg + '/'))) finding(node,'tooling-ui-import',name);
  if(forbidden(name)) finding(node,'forbidden-import',name);
  const own = name.match(/^(@will-labs\/(?:ui-react|ui|tokens))(?:\/(.*))?$/);
  if(own) {
   let permitted=input.policy.publicImports.includes(name);
   const candidates=[path.join(input.root,'node_modules',own[1],'package.json'),path.join(input.root,'packages',own[1].split('/')[1],'package.json')];
   const manifestPath=candidates.find(candidate=>fs.existsSync(candidate));
   if(manifestPath) {
    const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
    const subpath=own[2] ? './'+own[2] : '.';
    const exports=manifest.exports;
    permitted=typeof exports==='string' ? subpath==='.' : Boolean(exports && Object.keys(exports).some(key=>key===subpath || (key.includes('*') && subpath.startsWith(key.split('*')[0]) && subpath.endsWith(key.split('*')[1]))));
   }
   if(!permitted)finding(node,'private-import',name);
  }
 };
 function visit(node) {
  if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier))checkImport(node,node.moduleSpecifier.text);
  if(ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference) && node.moduleReference.expression && ts.isStringLiteral(node.moduleReference.expression))checkImport(node,node.moduleReference.expression.text);
  if(ts.isCallExpression(node) && (node.expression.kind===ts.SyntaxKind.ImportKeyword || node.expression.getText(source)==='require')) {
   if(node.arguments[0] && ts.isStringLiteralLike(node.arguments[0]))checkImport(node,node.arguments[0].text);
   else finding(node,'unresolved-import','Dynamic import needs review');
  }
  if(!library && ts.isCallExpression(node) && factoryNames.has(node.expression.getText(source).split('.').at(-1)) && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0]) && input.policy.nativeControls.includes(node.arguments[0].text))finding(node,'native-control',node.arguments[0].text);
  if(!library && (ts.isJsxOpeningElement(node)||ts.isJsxSelfClosingElement(node))) {
   const tag=node.tagName.getText(source);
   if(input.policy.nativeControls.includes(tag) || nativeAliases.has(tag))finding(node,'native-control',nativeAliases.get(tag) ?? tag);
  }
  if(ts.isPropertyAssignment(node) && node.name.getText(source)==='template' && ts.isStringLiteralLike(node.initializer))templates.push({file:relative,code:node.initializer.text,line:source.getLineAndCharacterOfPosition(node.getStart(source)).line+1,library});
  ts.forEachChild(node,visit);
 }
 visit(source);
}
if(input.mode !== 'catalog') {
 process.stdout.write(JSON.stringify({findings,templates}));
} else {
 const entry=path.resolve(input.root,input.entry);
 const program=ts.createProgram([entry],{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,skipLibCheck:true,noEmit:true});
 const checker=program.getTypeChecker();
 const source=program.getSourceFile(entry);
 const symbol=source && checker.getSymbolAtLocation(source);
 if(!symbol)throw new Error('No public module at catalog entry');
 const components=[];
 for(const exported of checker.getExportsOfModule(symbol)) {
  const actual=(exported.flags&ts.SymbolFlags.Alias) ? checker.getAliasedSymbol(exported) : exported;
  const declaration=actual.valueDeclaration ?? actual.declarations?.[0];
  if(!declaration)continue;
  const type=checker.getTypeOfSymbolAtLocation(actual,declaration);
  const signature=type.getCallSignatures()[0];
  if(!signature || !/^[A-Z]/.test(exported.name))continue;
  const first=signature.getParameters()[0];
  const propsType=first ? checker.getTypeOfSymbolAtLocation(first,declaration) : undefined;
  let functionNode = declaration;
  if(ts.isVariableDeclaration(functionNode)) {
    functionNode = functionNode.initializer;
    if(functionNode && ts.isCallExpression(functionNode))functionNode=functionNode.arguments[0];
  }
  const defaults = {};
  const binding=functionNode?.parameters?.[0]?.name;
  if(binding && ts.isObjectBindingPattern(binding))for(const element of binding.elements) {
    const value=element.initializer;
    if(value && ts.isStringLiteralLike(value))defaults[element.propertyName?.getText() ?? element.name.getText()]=value.text;
    else if(value && ts.isNumericLiteral(value))defaults[element.propertyName?.getText() ?? element.name.getText()]=Number(value.text);
    else if(value && [ts.SyntaxKind.TrueKeyword,ts.SyntaxKind.FalseKeyword].includes(value.kind))defaults[element.propertyName?.getText() ?? element.name.getText()]=value.kind===ts.SyntaxKind.TrueKeyword;
  }
  const props=propsType ? checker.getPropertiesOfType(propsType).map(prop=>({name:prop.name,required:!(prop.flags&ts.SymbolFlags.Optional),type:checker.typeToString(checker.getTypeOfSymbolAtLocation(prop,declaration),undefined,ts.TypeFormatFlags.NoTruncation),event:/^on[A-Z]/.test(prop.name),...(Object.hasOwn(defaults,prop.name) ? {default:defaults[prop.name]} : {})})) : [];
  components.push({id:exported.name,name:exported.name,framework:'react',status:actual.getJsDocTags().some(tag=>tag.name==='deprecated')?'deprecated':'exported',description:ts.displayPartsToString(actual.getDocumentationComment(checker)),contract:{props},source:path.relative(input.root,declaration.getSourceFile().fileName).replaceAll('\\','/'),evidence:{types:'derived from TypeScript public entry',accessibility:'requires behavioral evidence',responsive:'requires behavioral evidence',visual:'requires reviewed comparison'}});
 }
 const sources=program.getSourceFiles().filter(file=>{const rel=path.relative(input.root,file.fileName);return !rel.startsWith('..'+path.sep) && !path.isAbsolute(rel) && !rel.split(path.sep).includes('node_modules');}).map(file=>({file:path.relative(input.root,file.fileName).replaceAll('\\','/'),sha256:hash(file.text.replace(/\r\n/g,'\n'))})).sort((a,b)=>a.file.localeCompare(b.file));
 if(!sources.length)throw new Error('No source files available for catalog provenance');
 process.stdout.write(JSON.stringify({components,sources,sourceDigest:hash(JSON.stringify(sources))}));
}
