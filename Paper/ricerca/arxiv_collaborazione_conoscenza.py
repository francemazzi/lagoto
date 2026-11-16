"""Ricerca esplorativa su arXiv per due temi aggiunti il 16 novembre 2026:
A) contesto condiviso fra agenti di persone e ruoli diversi sullo stesso progetto;
B) knowledge base personale per progetto alimentata da più assistenti e dispositivi.
Scrive i risultati completi in arxiv/results_collab.json (cartella relativa)."""
import urllib.request, urllib.parse, time, re, json, sys, datetime
import xml.etree.ElementTree as ET
G1 = ['"large language model"','"large language models"','LLM','LLMs','agent','agents','assistant','assistants']
TEMI = {
 'A': ['blackboard','"shared memory"','"shared context"','"shared workspace"','"collaborative memory"','"team memory"',
       '"organizational memory"','"multi-user"','"multi-agent collaboration"','"agent interoperability"',
       '"agent communication protocol"','"agent-to-agent"','"Model Context Protocol"','"context sharing"',
       '"shared knowledge base"','"cross-functional"','"human-AI teaming"','"shared mental model"',
       '"common ground"','"group memory"','"institutional memory"','"cross-agent"','"multi-stakeholder"',
       '"collaborative workspace"','"project memory"'],
 'B': ['"personal knowledge base"','"personal knowledge graph"','"personal knowledge management"','"second brain"',
       'Zettelkasten','Obsidian','"note-taking"','"knowledge graph memory"','"memory graph"','"graph-based memory"',
       '"temporal knowledge graph"','"cross-device"','"cross-platform"','"cross-application"','"user-owned"',
       '"local-first"','"personal data store"','lifelogging','"personal wiki"','"knowledge base construction"',
       '"conversation history" "knowledge graph"','"unified memory"','"memory layer"','"hierarchical memory"',
       '"topic index"','"cross-conversation"'],
}
g1 = "(" + " OR ".join(f'ti:{t} OR abs:{t}' for t in G1) + ")"
ns = {'a':'http://www.w3.org/2005/Atom','o':'http://a9.com/-/spec/opensearch/1.1/'}
log=[]; recs={}
for tema, termini in TEMI.items():
  for t in termini:
    parti = re.findall(r'"[^"]+"|\S+', t)
    g2 = " AND ".join(f'(ti:{p} OR abs:{p})' for p in parti)
    q = f'{g1} AND {g2} AND submittedDate:[202201010000 TO 202611162359]'
    url = 'https://export.arxiv.org/api/query?' + urllib.parse.urlencode({'search_query':q,'start':0,'max_results':25,'sortBy':'relevance','sortOrder':'descending'})
    for attempt in range(4):
        try:
            root = ET.fromstring(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent':'scoping-review-script/0.1'}), timeout=60).read()); break
        except Exception as e:
            print('retry', t, e, file=sys.stderr); time.sleep(10)
    else:
        log.append({'tema':tema,'term':t,'error':True}); continue
    ents = root.findall('a:entry',ns)
    log.append({'tema':tema,'term':t,'query':q,'total':int(root.find('o:totalResults',ns).text),'collected':len(ents),'when':datetime.datetime.now().astimezone().isoformat(timespec='seconds')})
    for rank,e in enumerate(ents,1):
        id_ = e.find('a:id',ns).text.rsplit('/',1)[-1]; base = re.sub(r'v\d+$','',id_)
        r = recs.setdefault(base, {'id':id_,'title':' '.join(e.find('a:title',ns).text.split()),'published':e.find('a:published',ns).text[:10],'updated':e.find('a:updated',ns).text[:10],'abstract':' '.join(e.find('a:summary',ns).text.split()),'authors':[a.find('a:name',ns).text for a in e.findall('a:author',ns)],'hits':[]})
        r['hits'].append([tema,t,rank])
    time.sleep(3.2)
json.dump({'log':log,'records':recs}, open('arxiv/results_collab.json','w'), ensure_ascii=False, indent=1)
for l in log: print(l.get('tema'), l.get('term'), l.get('total'), l.get('collected'), l.get('when'), 'ERR' if l.get('error') else '')
print('unique', len(recs))
