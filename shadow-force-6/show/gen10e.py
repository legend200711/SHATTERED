HS=[('ROWAN',-590,10),('ELI',-490,50),('NAOMI',-385,10),('ZOE',-285,50),('MALIK',-185,10),('MATEO',-85,50)]
ES=[('ASHER',95,50,'stern'),('KNOX',195,10,'stern'),('SLOANE',300,50,'plain'),('VERA',400,10,'plain'),('SILAS',495,50,'smug'),('THORNE',595,10,'grin')]
def E(n,x,z=30,p='fist',f=None,d='<',fl=''):
    f=f or dict(ASHER='stern',SLOANE='plain',KNOX='stern',VERA='plain',SILAS='smug',THORNE='grin')[n]; return f"{n} {x} {z} {p} {f} +suit {fl} {d}"
