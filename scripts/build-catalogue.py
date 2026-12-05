"""Build reviewed catalogue metadata from the saved Firecrawl research.

The .firecrawl folder is local research input, not runtime application code.
Only titles, source links, and basic facts enter the public data file.
"""
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
def read(name):
    return (ROOT / '.firecrawl' / (name + '.md')).read_text()
def key(url):
    return unquote(url.split('jojowiki.com/')[-1]).rstrip(')') if url.endswith('))') else unquote(url.split('jojowiki.com/')[-1])
def stable(prefix, value):
    return prefix + '-' + hashlib.sha256(value.encode()).hexdigest()[:12]
def category(name):
    s = read(name).split('## Pages in category')[-1]
    s = re.split(r'Retrieved from|## Navigation menu', s)[0]
    return re.findall(r'^- \[([^\]]+)\]\((https://jojowiki.com/[^ ]+) "', s, re.M)
def item(id, title, source, **extras):
    return dict(id=id, title=title, source=source, released=True, **extras)

names = ['Phantom Blood','Battle Tendency','Stardust Crusaders','Diamond is Unbreakable','Golden Wind','Stone Ocean','Steel Ball Run','JoJolion','The JOJOLands']
slugs = ['Phantom_Blood','Battle_Tendency','Stardust_Crusaders','Diamond_is_Unbreakable','Vento_Aureo','Stone_Ocean','Steel_Ball_Run','JoJolion','The_JOJOLands']
years = ['1987–1988','1987–1989','1989–1992','1992–1995','1995–1999','1999–2003','2004–2011','2011–2021','2023–present']
places = ['England · 1880s','New York & Europe · 1938','Japan to Egypt · 1989','Morioh, Japan · 1999','Italy · 2001','Florida · 2011','United States · 1890','Morioh, Japan · 2011','Hawaii · 2020s']
colors = ['pink','lime','purple','yellow','pink','green','orange','blue','purple']
chapters = [44,69,152,174,155,158,95,110,42]
volumes = [5,7,16,18,17,17,24,27,9]
parts = [dict(number=i+1,title=n,source='https://jojowiki.com/'+slugs[i],years=years[i],setting=places[i],color=colors[i]) for i,n in enumerate(names)]
groups=[]
for p in parts[:7]:
    groups.append(dict(id=f'anime-{p["number"]}',title=p['title'],medium='anime',kind='Main series',part=p['number'],source='https://jojowiki.com/List_of_Episodes',note='TV / streaming series. Episode titles can contain spoilers.',units=[]))
episode_links=re.findall(r'\*\*\[([^\]]+)\]\((https://jojowiki.com/[^ ]+) "([^\"]+)"\)\*\*',read('episode-list'))
recaps=[]
for title,url,label in episode_links:
    match=re.fullmatch(r'(?:(SC|DU|GW|SO|SBR) )?Episode (\d+(?:\.\d+)?)',label)
    if not match: continue
    prefix,num=match.groups();n=float(num)
    if '.' in num:
        recaps.append(item('anime-recap-'+num,title,url,label='Recap '+num));continue
    part=({'SC':3,'DU':4,'GW':5,'SO':6,'SBR':7}.get(prefix) if prefix else (1 if n<=9 else 2))
    local=int(n)-(9 if part==2 else 0)
    u=item(f'anime-p{part}-e{local}',title,url,label=f'Episode {local}')
    if part==7 and n>12: u['released']=False;u['label']=f'Episode {local} · 2027'
    groups[part-1]['units'].append(u)
groups.append(dict(id='anime-recaps',title='Golden Wind recaps',medium='anime',kind='Special',part=5,source='https://jojowiki.com/List_of_Episodes',note='Three recap episodes. These are separate from the 39 main episodes.',units=recaps))
for f,gid,title,part in [('ova','anime-ova','Stardust Crusaders — OVA',3),('rohan-ova','anime-rohan','Thus Spoke Kishibe Rohan — OVA',4)]:
    links=re.findall(r'\*\*\[([^\]]+)\]\((https://jojowiki.com/(?:TSKR_)?Episode_[^ ]+) "',read(f))
    groups.append(dict(id=gid,title=title,medium='anime',kind='OVA',part=part,source='https://jojowiki.com/'+('JoJo%27s_Bizarre_Adventure_(OVA)' if f=='ova' else 'Thus_Spoke_Kishibe_Rohan_(OVA)'),note='OVA means original video animation. Episode numbers follow the source; release order can differ.',units=[item(stable(gid,u),t,u,label='Episode '+re.search(r'Episode_(\d+)',u).group(1)) for t,u in dict.fromkeys(links)]))
start=1
for i,p in enumerate(parts):
    units=[]
    for c in range(1,chapters[i]+1):
        path=f'Chapter_{start+c-1}' if i<5 else f'{["SO","SBR","JJL","TJL"][i-5]}_Chapter_{c}'
        units.append(item(f'manga-p{i+1}-c{c}',f'Chapter {c}','https://jojowiki.com/'+path,label=f'Chapter {c}'))
    groups.append(dict(id=f'manga-{i+1}',title=p['title'],medium='manga',kind='Main manga',part=i+1,source=p['source'],note=f'{years[i]} · {volumes[i]} Japanese volumes. '+('Ongoing. Chapters 1–42 are in this review.' if i==8 else 'Complete. Chapter numbers restart at each part.'),units=units))
    start+=chapters[i]

sources=[('novels','Novel'),('short-stories','Short story'),('books','Reference book'),('artbooks','Artbook'),('guidebooks','Guidebook'),('spin-offs-correct','Manga spin-off')]
entries={};coverage=[];excluded=[]
adaptations={'At a Confessional (Film)','Rohan au Louvre (Film)','Thus Spoke Kishibe Rohan (OVA)','Thus Spoke Kishibe Rohan (TV Drama)','Diamond is Unbreakable (CD)'}
navigation={'VS JOJO','Jump Novel','Thus Spoke Kishibe Rohan: Short Story Collection'}
related={'Alex Rider','Diesel','Executioner Sanson',"Hirohiko Araki's Bizarre Horror Movie Analysis", "Hirohiko Araki's Manga Techniques", "Hirohiko Araki's New Manga Techniques", "Hirohiko Araki's Super-Favorites! Rules of Movies",'Cool Shock B.T. (Reboot)','Cool Shock Old B.T.','Cool Shock Old B.T. (Volume)'}
for source,kind in sources:
    included=[]
    for title,url in category(source):
        slug=key(url)
        reason=None
        if re.search(r'/[a-z]{2}(?:-[a-z]+)?$',slug): reason='Translation page; same work'
        elif title in adaptations:reason='Screen or audio adaptation; not literature'
        elif title in navigation:reason='Series or publication index; individual works are listed'
        elif title.startswith('Template:'):reason='Wiki template'
        if reason:excluded.append(dict(title=title,source=url,reason=reason));continue
        if slug not in entries:entries[slug]=dict(id=stable('book',slug),title=title,source=url,kind=kind,related=title in related,part=0)
        if kind in ['Guidebook','Artbook']:entries[slug]['kind']=kind
        if title.startswith('TSKR Short Stories Volume'):entries[slug]['kind']='Story collection'
        included.append(slug)
    coverage.append(dict(input=source,categoryEntries=len(category(source)),included=included))
# These two manga works are linked in the Rohan chapter source, not the category.
for title,slug in [('Rohan au Louvre','Rohan_au_Louvre'),('Kishibe Rohan Meets Gucci','Kishibe_Rohan_Meets_Gucci')]:
    entries[slug]=dict(id=stable('book',slug),title=title,source='https://jojowiki.com/'+slug,kind='Manga spin-off',related=False,part=4)
for issue in ['2022 SPRING','2022 WINTER','2023 WINTER','2024 WINTER','2025 SUMMER','2026 SPRING']:
    slug='JOJO_magazine_'+issue.replace(' ','_')
    entries[slug]=dict(id=stable('book',slug),title='JOJO magazine '+issue,source='https://jojowiki.com/'+slug,kind='Magazine',related=False,part=0)

rohan=read('rohan-manga').split('### Episodes')[1].split('## Plot Summary')[0]
stories=list(dict.fromkeys(re.findall(r'\[_([^\]]+)\]\((https://jojowiki.com/TSKR_Episode_[^ ]+)',rohan)))
for slug,entry in sorted(entries.items(),key=lambda x:x[1]['title'].casefold()):
    kind=entry['kind'];medium='manga' if kind=='Manga spin-off' and not entry['related'] else 'literature'
    units=[item(entry['id'],entry['title'],entry['source'],label='Work')]
    note='Track this work as one item. Editions and translations share this entry.'
    if kind=='Story collection':note='Collection volume. Its stories also have separate entries. This is not a count of unique stories.'
    if slug=='Thus_Spoke_Kishibe_Rohan':
        units=[item(stable('rohan-story',u),t.rstrip('_'),u,label=f'Story {i+1}') for i,(t,u) in enumerate(stories)]
        note='11 named stories, published in 14 instalments. Rohan au Louvre and the Gucci story have separate entries.'
    if entry['related']:note='Related Araki work. This is not part of the JoJo story.'
    groups.append(dict(**entry,medium=medium,note=note,units=units))

films=[('Phantom Blood','Phantom_Blood_(Film)','2007 · Animated film. No public home-video release.'),('Diamond is Unbreakable — Chapter 1','Diamond_is_Unbreakable_(Film)','2017 · Live-action film.'),('Rohan au Louvre','Rohan_au_Louvre_(Film)','2023 · Live-action film.'),('At a Confessional','At_a_Confessional_(Film)','2025 · Live-action film.')]
for i,(title,slug,note) in enumerate(films):
    groups.append(dict(id=f'film-{i+1}',title=title,medium='films',kind='Film',part=[1,4,4,4][i],source='https://jojowiki.com/'+slug,note=note,units=[item(f'film-{i+1}-watched',title,'https://jojowiki.com/'+slug,label='Film')]))

characters={}
for p in range(1,10):
    s=read('character-list' if p==1 else f'characters-{p}')
    # Named roster before the musical section and wiki category/navigation.
    s=s.split('## Musical')[0].split('## Subcategories')[0]
    s=s[s.find('**Characters'):]
    # A roster name follows its avatar row; ordinary navigation links do not.
    for name,url in re.findall(r'^\[!\[[^\n]*\n\n\[([^!\[\]\n][^\]\n]*)\]\((https://jojowiki.com/[^ ]+) "',s,re.M):
        if not name or any(v in url for v in ['Category:','File:','Template:','#','index.php']):continue
        slug=key(url)
        if slug not in characters:characters[slug]=dict(id=stable('character',slug),name=name,source=url,parts=[])
        if p not in characters[slug]['parts']:characters[slug]['parts'].append(p)
data=dict(reviewed='2026-12-06',parts=parts,groups=groups,characters=list(characters.values()))
(ROOT/'src'/'catalogue.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
(ROOT/'docs'/'source-coverage.json').write_text(json.dumps(dict(reviewed=data['reviewed'],categories=coverage,excluded=excluded),ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(groups=len(groups),characters=len(characters),byMedium={m:sum(len(g['units']) for g in groups if g['medium']==m) for m in ['anime','manga','films','literature']})))
