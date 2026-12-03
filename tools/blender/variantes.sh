#!/bin/bash
# genera variantes por personaje y mide el estiramiento; elige la mejor
c=$1; a=$2; B=/tmp/blender-4.2.3-linux-x64/blender; T=/home/user/Sorpresa/tools/blender; M=/home/user/Sorpresa/bestiario/assets/models; O=/tmp/var/$c; mkdir -p $O
score(){ $B -b -P /tmp/estira.py -- $1 2>/dev/null | grep ESTIRA | cut -d' ' -f3- | tr ' ' '\n' | grep -v '^$' | grep -v walk | cut -d: -f2 | sort -g | tail -1; }
echo "orig $(score $M/${c}_anim.glb)" > $O/res.txt
mk(){ v=$1; shift; f=$O/rig_$v.py; cp $T/${c}_v2_rig.py $f; sed -i "s#os.path.dirname(os.path.abspath(__file__))#'$T'#" $f; for l in "$@"; do echo "$l" >> $f; done
  $B -b -P $T/rerig.py -- $M/${c}_anim.glb $O/$v.glb $f $T/$a.py > $O/$v.log 2>&1 && echo "$v $(score $O/$v.glb)" >> $O/res.txt; }
mk heat
mk heatS "SMOOTH = 5" "REACH = .16"
mk old "WEIGHTS = 'old'"
mk old45 "WEIGHTS = 'old'" "ARM_LIMIT = 35"
mk heat35 "ARM_LIMIT = 35" "SMOOTH = 4"
sort -k2 -g $O/res.txt | head -1 > $O/best.txt; echo "$c: $(tr '\n' ' ' < $O/res.txt) -> $(cat $O/best.txt)"
