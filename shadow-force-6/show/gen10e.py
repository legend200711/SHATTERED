HS=[('ROWAN',-590,10),('ELI',-490,50),('NAOMI',-385,10),('ZOE',-285,50),('MALIK',-185,10),('MATEO',-85,50)]
ES=[('ASHER',95,50,'stern'),('KNOX',195,10,'stern'),('SLOANE',300,50,'plain'),('VERA',400,10,'plain'),('SILAS',495,50,'smug'),('THORNE',595,10,'grin')]
def E(n,x,z=30,p='fist',f=None,d='<',fl=''):
    f=f or dict(ASHER='stern',SLOANE='plain',KNOX='stern',VERA='plain',SILAS='smug',THORNE='grin')[n]; return f"{n} {x} {z} {p} {f} +suit {fl} {d}"

EP={'ASHER':('fist','stern','hold'),'SLOANE':('skate','plain','brace'),'KNOX':('brace','stern','strong'),'VERA':('brace','plain','halt'),'SILAS':('brace','smug','cross'),'THORNE':('fist','grin','up')}
def echange():
    """the evil six change, one after the other: the shadow comes up from the floor"""
    from lib10 import w
    for n,(a,f,b) in EP.items():
        w(f"= etrans {n} | c | | {n} 0 0 {a} {f} >\n@ 1s 0 -310 1.08\n% echange10 1.25 {n}\n* rushin .8\n* lowhum .7\n. .6\n* fogsizzle .6\n: {n} {b} +suit +face\n* change .7\n. .8\n% shut10 .6 {n}\n* click1 .8\n. .3\n: {n} -face\n. .6")
def echange_all():
    from lib10 import w
    X=[('VERA',-430),('SLOANE',-260),('ASHER',-85),('KNOX',95),('SILAS',275),('THORNE',445)]
    w("= etrans ALL | c | | "+', '.join(f"{n} {x} 20 fist {EP[n][1]}" for n,x in X)+"\n@ 2.2s 0 -330 .86\n"+'\n'.join(f"% echange10 2 {n}" for n,x in X)+"\n* rushin 1\n* lowhum 1.1\n. .95\n* change .9\n: VERA,SLOANE,ASHER,KNOX,SILAS,THORNE brace +suit +face\n! shake .4 8\n. .9\n"+'\n'.join(f"% shut10 .6 {n}" for n,_ in X)+"\n* click1 1\n. .3\n: VERA,SLOANE,ASHER,KNOX,SILAS,THORNE -face\n. 1")
