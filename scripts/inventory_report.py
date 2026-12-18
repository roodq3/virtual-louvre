"""Workbook accompanying the full inventory. Python dependency: xlsxwriter."""
from pathlib import Path
from xlsxwriter import Workbook
fields = """索引|arkId|每条馆藏的永久标识
索引|url|卢浮宫馆藏页面
索引|modified |记录修订日期，原字段名末尾有空格
索引|objectNumber|馆藏编号，可能有多个旧编号
索引|collection|馆藏部门或系列
名称|title|主要题名
名称|titleComplement|题名补充
名称|denominationTitle|名称、器类及题名类型
名称|objectType|作品类型
名称|index|馆方分类索引
展陈|room|展厅、馆翼、楼层等原文
展陈|currentLocation|所在位置、展柜、外馆名称或未展出状态
创作|creator|作者、画派、作坊或其他归属，可能含历史归属
创作|displayDateCreated|馆方年代描述，可能是区间或历史时期
创作|dateCreated|结构化年代、精度及不确定性
创作|placeOfCreation|制作地
外观|dimension|尺寸或重量，可含画框及附件
外观|materialsAndTechniques|材质与技法
外观|shape|形制
内容|description|馆方说明或图像描述，多为法文
内容|inscriptions|题记、印记、铭文或文字类型
内容|namesAndTitles|涉及的人名、称号或头衔
内容|onomastics|专名资料
图像|image|图像链接、缩略图、署名、视角类型和次序
来源|placeOfDiscovery|发现地或发掘地点
来源|dateOfDiscovery|发现日期
来源|provenance|来源地或出处
来源|historicalContext|历史背景
来源|objectHistory|作品流传史
收藏|previousOwner|曾经的持有者、机构与角色
收藏|acquisitionDetails|入藏方式、日期及相关说明
收藏|ownedBy|所有权归属
收藏|heldBy|保管机构
收藏|longTermLoanTo|长期寄存或借展机构
收藏|isMuseesNationauxRecuperation|是否属于法国国家博物馆追回艺术品名录 MNR，包含是与否
研究|bibliography|参考文献
研究|exhibition|展览史
研究|relatedWork|关联作品与关系
专门编目|printsDrawingsEntity|素描与版画编目单元
专门编目|printsDrawingsCollection|素描与版画系列
专门编目|originalObject|原作资料
专门编目|printState|版次或版画状态
专门编目|jabachInventory|雅巴赫旧藏清册
专门编目|napoleonInventory|拿破仑时期清册"""
names = {
    'Département des Antiquités orientales':'古代近东文物',
    'Département des Antiquités grecques, étrusques et romaines':'希腊、伊特鲁里亚与罗马古物',
    'Département des Antiquités égyptiennes':'古埃及文物',
    "Département des Objets d'art du Moyen Age, de la Renaissance et des temps modernes":'装饰艺术',
    "Département des Arts de l'Islam":'伊斯兰艺术',
    'Département des Arts de Byzance et des Chrétientés en Orient':'拜占庭与东方基督教艺术',
    'Département des Peintures':'绘画',
    "Service de l'Histoire du Louvre":'卢浮宫历史',
    'Département des Sculptures du Moyen Age, de la Renaissance et des temps modernes':'雕塑',
    'Musée national Eugène-Delacroix':'德拉克洛瓦国家博物馆',
    'Sculptures des jardins':'花园雕塑',
}

def report(d):
    rows=[line.split('|') for line in fields.splitlines()]
    assert sorted(k for g,k,n in rows)==d['fields']
    path=Path(__file__).resolve().parents[1]/'Louvre-fields.xlsx'
    book=Workbook(str(path),{'strings_to_urls':False})
    def fmt(**kw):
        return book.add_format(dict(font_name='Microsoft YaHei',font_size=10,valign='vcenter',
            font_color='#173449',text_wrap=True,**kw))
    top=book.add_format(dict(font_name='Microsoft YaHei',font_size=16,bold=True,font_color='white',
                             valign='vcenter',indent=1,bg_color='#16374C'))
    sub=fmt(bg_color='#F3E8CF',indent=1)
    head=fmt(bg_color='#CFE6E4',bold=True,indent=1)
    link=fmt(underline=True)
    cell=[fmt(bg_color=c,indent=1) for c in ['#FFFFFF','#EDF3F5']]
    num=[fmt(bg_color=c,num_format='#,##0',align='right',indent=1) for c in ['#FFFFFF','#EDF3F5']]
    pct=fmt(num_format='0.0%',align='right',indent=1)
    def sheet(name,title,caption,widths,headers):
        s=book.add_worksheet(name)
        s.hide_gridlines(2)
        s.set_tab_color('#277E76')
        s.freeze_panes(4,1)
        s.set_landscape()
        s.fit_to_pages(1,0)
        s.repeat_rows(0,3)
        for i,w in enumerate(widths):s.set_column(i,i,w)
        s.merge_range(0,0,0,len(widths)-1,title,top)
        s.set_row(0,41)
        s.merge_range(1,0,1,len(widths)-1,caption,sub)
        s.set_row(1,38)
        s.set_row(2,7)
        s.write_row(3,0,headers,head)
        s.set_row(3,31)
        return s
    def row(s,i,values,h=31):
        s.set_row(i,h)
        for c,v in enumerate(values):
            s.write(i,c,v,(num if type(v)==int else cell)[i%2])
    total=d['narks']
    def ratio(s,i,col,n,den):s.write_formula(i,col,f'={n}{i+1}/{den}',pct,s.table[i][ord(n)-65].number/den)
    def bar(s,end,c):
        s.conditional_format(4,c,end,c,dict(type='data_bar',bar_color='#83C6BC',bar_solid=True,
            min_type='num',min_value=0,max_type='num',max_value=1))
    s=sheet('总览','卢浮宫馆藏档案   /   2025 年 6 月','第三方保存的卢浮宫馆藏数据，共 250,769 个不同的 ARK。展陈信息只描述当时的记录。',[26,16,16,67],['统计项目','条目数','占全库','读法'])
    metrics=[(k,v,{'有展厅字段':'部分可定位到展柜。没有室内三维坐标。','未展出':'馆方位置写作 non exposé。','其他位置':'展厅字段空白，位置栏另有记录，如外馆或分馆。'}[k])
        for k,v in d['states'].items()]
    metrics.extend([('附图片链接',d['images']['linked'],f"共 {d['images']['records']:,} 条图片记录，可能有正反面、局部、装框和不同拍摄版本。"),
        ('有多幅图片',d['images']['multiple'],'统计至少两条图片记录的馆藏。'),
        ('有尺寸或重量',d['counts']['dimension'],'有至少一项测量记录，不保证长宽高齐全。'),
        ('有馆方描述',d['counts']['description'],'原始文字详略不一，主要为法文。')])
    for i,(k,n,t) in enumerate(metrics,4):
        row(s,i,[k,n,None,t],44)
        ratio(s,i,2,'B',total)
    bar(s,10,2)
    for i,(title,url) in enumerate([('馆方数据库','https://collections.louvre.fr/'),('数据快照','https://huggingface.co/datasets/Agathe1489/Louvre-ARK'),('使用条款与图片权利','https://collections.louvre.fr/en/page/cgu')],12):
        s.set_row(i,25)
        s.write(i,0,title,cell[0]);s.merge_range(i,1,i,3,'',link);s.write_url(i,1,url,link)
    s=sheet('字段说明','44 个原始字段','“有值”指非空文字、列表或对象。布尔值的真与假均计入。字段填写量可以重叠。',[15,35,48,16,15,21],['类别','原始字段','中文含义','全库有值','覆盖率','有展厅且有值'])
    for i,(group,k,name) in enumerate(rows,4):
        row(s,i,[group,k,name,d['counts'].get(k,0),None,d['byroom'].get(k,0)],36)
        ratio(s,i,4,'D',total)
    s.autofilter(3,0,47,5)
    bar(s,47,4)
    s=sheet('馆藏部门','11 个馆藏部门或系列','一个馆藏标识归入一个部门。展厅字段有值也可能涉及临时展览或旧厅号。',[34,18,19,16,53],['部门或系列','总量','有展厅字段','部门内占比','馆方原文'])
    for i,(k,n) in enumerate(sorted(d['collect'].items(),key=lambda p:-p[1]),4):
        row(s,i,[names[k],n,d['roomdept'].get(k,0),None,k],42)
        s.write_formula(i,3,f'=C{i+1}/B{i+1}',pct,d['roomdept'].get(k,0)/n)
    s.autofilter(3,0,14,4)
    bar(s,14,3)
    s=sheet('档案实例','五条记录的原始信息','点击馆藏号可访问卢浮宫的最新记录。下表保留 2025 年 6 月的位置原文及图片条数。',[19,20,42,46,36,12],['馆藏号','ARK','原题','位置原文','尺寸或重量','图数'])
    for i,j in enumerate(d['examples'].values(),4):
        row(s,i,['',j['arkId'],j['title'],j['currentLocation'],' · '.join(v['type']+' '+v['displayDimension']for v in j['dimension']),len(j['image'])],120)
        s.write_url(i,0,j['url'],link,j['objectNumber'][0]['value'])
    book.close()
