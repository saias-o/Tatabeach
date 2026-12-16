const fs=require('node:fs'),esbuild=require('esbuild')
const read=path=>fs.readFileSync(path,'utf8')
const js=esbuild.buildSync({entryPoints:['game.js'],bundle:true,minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
const font=(name,w,style)=>fs.readFileSync('node_modules/@fontsource/'+name+'/files/'+name+'-latin-'+w+'-'+style+'.woff2').toString('base64')
const licenses=['three','@fontsource/barlow-condensed','@fontsource/manrope'].map(p=>read('node_modules/'+p+'/LICENSE')).join('\n')
const notices='Body assets CC0 MakeHuman, via https://github.com/ffunch/vrm-avatar-maker\n'+read('raw/vrm-LICENSE')+'\n'+read('raw/credits.md')+'\n'+read('raw/license.txt')+'\nModels adapted from https://github.com/memoriesrohit/avatar-studio\nCC0 textures from https://polyhaven.com/ : sand_02, gravelly_sand, sparse_grass, white_plaster_rough_01, roof_slates_02, rustic_stone_wall, wood_planks_grey, cliff_side, rock_06. CC0 models from Poly Haven: namaqualand_boulder_03, namaqualand_boulder_04, namaqualand_boulder_06.\nThe data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.\nCMU 07_01, 09_01, 125_06, 134_03, 134_05, 134_15. BVH conversion by Bruce Hahne via https://github.com/una-dinosauria/cmu-mocap. Do not resell motion data directly.'
const page=read('menu.html').replace('FONT1',font('barlow-condensed',900,'italic')).replace('FONT2',font('manrope',800,'normal')).replace('/*SCRIPT*/',()=>js)
const license='TATABEACH · GPL-3.0-only\nSource: https://github.com/saias-o/Tatabeach\n'+read('LICENSE')
fs.writeFileSync('Tatabeach.html',page+'\n<!--\n'+license+'\nThird-party notices\n'+licenses+'\n'+notices+'\n-->')
