import urllib.request, urllib.parse, time, re, json, sys, datetime
import xml.etree.ElementTree as ET
G1 = ['"large language model"','"large language models"','LLM','LLMs','"coding agent"','"coding agents"','"chat assistant"','"chat assistants"']
G2 = ['"context management"','"conversation state"','"chat history"','"long-term memory"','"conversational memory"','"personal memory"','compaction','"context compression"','"memory retrieval"','handoff','takeover','"context portability"','"session migration"','"memory transfer"','"cross-provider"','interoperability']
g1 = "(" + " OR ".join(f'ti:{t} OR abs:{t}' for t in G1) + ")"
ns = {'a':'http://www.w3.org/2005/Atom','o':'http://a9.com/-/spec/opensearch/1.1/'}
N = int(sys.argv[1]) if len(sys.argv)>1 else 30
log=[]; recs={}
for t in G2:
    q = f'{g1} AND (ti:{t} OR abs:{t}) AND submittedDate:[202201010000 TO 202611152359]'
    url = 'https://export.arxiv.org/api/query?' + urllib.parse.urlencode({'search_query':q,'start':0,'max_results':N,'sortBy':'relevance','sortOrder':'descending'})
    for attempt in range(4):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent':'scoping-review-script/0.1'}), timeout=60).read()
            root = ET.fromstring(data); break
        except Exception as e:
            print('retry', t, e, file=sys.stderr); time.sleep(10)
    else:
        log.append({'term':t,'error':True}); continue
    total = int(root.find('o:totalResults',ns).text)
    ents = root.findall('a:entry',ns)
    log.append({'term':t,'query':q,'total':total,'collected':len(ents),'when':datetime.datetime.now().astimezone().isoformat(timespec='seconds')})
    for rank,e in enumerate(ents,1):
        id_ = e.find('a:id',ns).text.rsplit('/',1)[-1]
        base = re.sub(r'v\d+$','',id_)
        r = recs.setdefault(base, {'id':id_,'title':' '.join(e.find('a:title',ns).text.split()),'published':e.find('a:published',ns).text[:10],'updated':e.find('a:updated',ns).text[:10],'abstract':' '.join(e.find('a:summary',ns).text.split()),'authors':[a.find('a:name',ns).text for a in e.findall('a:author',ns)],'hits':[]})
        r['hits'].append([t,rank])
    time.sleep(3.2)
json.dump({'log':log,'records':recs}, open('arxiv/results.json','w'), ensure_ascii=False, indent=1)
for l in log: print(l.get('term'), l.get('total'), l.get('collected'))
print('unique', len(recs))
