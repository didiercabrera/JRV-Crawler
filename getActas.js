var fs = require('fs');
const { exec } = require('child_process');
const shell = require('shelljs')



var mesas_inicio = 12473;
var mesas_fin = 12526;

var datos = [];

async function getDatosActa(){

  for(var index = mesas_inicio; index < mesas_fin; index++){
    console.log(index);
    try{
      var response = await fetch("https://resultadosgenerales2025-api.cne.hn/esc/v1/presentacion-resultados", {
        "headers": {
          "accept": "application/json, text/plain, */*",
          "accept-language": "es-US,es-HN;q=0.9,es;q=0.8,en-US;q=0.7,en;q=0.6,es-419;q=0.5,pt;q=0.4",
          "authorization": "Bearer null",
          "cache-control": "no-cache",
          "content-type": "application/json",
          "pragma": "no-cache",
          "sec-ch-ua": "\"Google Chrome\";v=\"107\", \"Chromium\";v=\"107\", \"Not=A?Brand\";v=\"24\"",
          "sec-ch-ua-mobile": "?0",
          "sec-ch-ua-platform": "\"Linux\"",
          "sec-fetch-dest": "empty",
          "sec-fetch-mode": "cors",
          "sec-fetch-site": "same-site",
          "Referer": "https://resultadosgenerales2025.cne.hn/",
          "Referrer-Policy": "strict-origin-when-cross-origin"
        },
        "body": {
          "codigos":"[]",
          "tipco":"03",
          "depto":"08",
          "comuna":"00",
          "mcpio":"026",
          "zona":"02",
          "pesto":"006",
          "mesa":index
        },
        "method": "POST"
      });

      if(response.ok){
        throw new Error('Fallo la carga');
      }

      var data = response.json();
      console.log(data);

    }
    catch(err){
      console.log(err)
    }
  }

}

// getDatosActa()
var centrosJRV = {
  '006':['12501','12502','12503'],
  '015':['12525'],
  '002':['12483','12484','12485','12486','12487','12488'],
  '003':['12489','12490'],
  '009':['12507','12508'],
  '010':['12509','12510','12511'],
  '014':['12522','12523','12524'],
  '011':['12512','12513'],
  '013':['12518','12519','12520','12521'],
  '012':['12514','12515','12516','12517'],
  '004':['12491','12492'],
  '005':['12493','12494','12495','12496','12497','12498','12499','12500'],
  '008':['12504','12505','12506'],
  '001':['12473','12474','12475','12476','12477','12478','12479','12480','12481','12482']
}

var DATA_TYPES = {
  'alcalde':"03",
  'diputados':"02",
  'presidente':"01"
}

function buildMesas(){
  var JRVS = {}

  Object.keys(centrosJRV).map(function(centro){
    centrosJRV[centro].map(function(jrv){
      JRVS[jrv] = centro
    })
  })
  return JRVS;
}


function buildStringPresidentes(){
  var CENTROS_JRVS = buildMesas();
  for(var index = mesas_inicio; index < mesas_fin; index++){
    var mesa = index;
    var centro = CENTROS_JRVS[mesa];
    var str= `curl -o mesa-${mesa}.json 'https://resultadosgenerales2025-api.cne.hn/esc/v1/presentacion-resultados' -H 'authority: resultadosgenerales2025-api.cne.hn' -H 'accept: application/json, text/plain, */*' -H 'accept-language: es-US,es-HN;q=0.9,es;q=0.8,en-US;q=0.7,en;q=0.6,es-419;q=0.5,pt;q=0.4' -H 'authorization: Bearer null' -H 'cache-control: no-cache' -H 'content-type: application/json' -H 'origin: https://resultadosgenerales2025.cne.hn' -H 'pragma: no-cache' -H 'referer: https://resultadosgenerales2025.cne.hn/' -H 'sec-ch-ua: "Google Chrome";v="107", "Chromium";v="107", "Not=A?Brand";v="24"' -H 'sec-ch-ua-mobile: ?0' -H 'sec-ch-ua-platform: "Linux"' -H 'sec-fetch-dest: empty' -H 'sec-fetch-mode: cors' -H 'sec-fetch-site: same-site' -H 'user-agent: Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/107.0.0.0 Safari/537.36' --data-raw '{"codigos":[],"tipco":"01","depto":"08","comuna":"00","mcpio":"026","zona":"02","pesto":"${centro}","mesa":${mesa}}' --compressed`
    console.log('PREPARANDO JRV : ',mesa);
  }
}

function buildCSV(dataType){
  var dataToWrite = 'JRV,DC,LIBRE,PINU,LIBERAL,NACIONAL\n';
  var JRV_DATA = {}

  console.log('CREANDO ARCHIVO : ', dataType);
  for(var index = mesas_inicio; index < mesas_fin; index++){
    var mesa = index;

    JRV_DATA[mesa] = {
        'JRV':mesa,
        '0001':0,
        '0002':0,
        '0003':0,
        '0004':0,
        '0005':0
    }

    var data = require(`./${dataType}/mesa-${mesa}.json`)

    data.candidatos.map(function(datos_candidato){
      JRV_DATA[mesa][ datos_candidato.parpo_id ] = datos_candidato.votos
    })
    // console.log(JRV_DATA);
  }

  Object.keys(JRV_DATA).map(function(key){
    var values = JRV_DATA[key];
    dataToWrite += `${values['JRV']},${values['0001']},${values['0002']},${values['0003']},${values['0004']},${values['0005']}\n`;
  })

  fs.writeFile(`data/${dataType}.csv`, dataToWrite, 'utf8', function (err) {
    if (err) {
      console.log('Some error occured - file either not saved or corrupted file saved.');
    } else {
      console.log('--OK');
    }
  });
}


function buildScripts(dataType){

  var CENTROS_JRVS = buildMesas();
  var dataToWrite='#!/bin/bash\n';
  var cneDataType = DATA_TYPES[dataType];
  console.log('CREANDO SCRIPTS : ',dataType,cneDataType);

  return new Promise(function (resolve,reject){

    for(var index = mesas_inicio; index < mesas_fin; index++){
      var mesa = index;
      var centro = CENTROS_JRVS[mesa];
      var str = `curl -o ${dataType}/mesa-${mesa}.json 'https://resultadosgenerales2025-api.cne.hn/esc/v1/presentacion-resultados' -H 'authority: resultadosgenerales2025-api.cne.hn' -H 'accept: application/json, text/plain, */*' -H 'accept-language: es-US,es-HN;q=0.9,es;q=0.8,en-US;q=0.7,en;q=0.6,es-419;q=0.5,pt;q=0.4' -H 'authorization: Bearer null' -H 'cache-control: no-cache' -H 'content-type: application/json' -H 'origin: https://resultadosgenerales2025.cne.hn' -H 'pragma: no-cache' -H 'referer: https://resultadosgenerales2025.cne.hn/' -H 'sec-ch-ua: "Google Chrome";v="107", "Chromium";v="107", "Not=A?Brand";v="24"' -H 'sec-ch-ua-mobile: ?0' -H 'sec-ch-ua-platform: "Linux"' -H 'sec-fetch-dest: empty' -H 'sec-fetch-mode: cors' -H 'sec-fetch-site: same-site' -H 'user-agent: Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/107.0.0.0 Safari/537.36' --data-raw '{"codigos":[],"tipco":"${cneDataType}","depto":"08","comuna":"00","mcpio":"026","zona":"02","pesto":"${centro}","mesa":${mesa}}' --compressed`
      dataToWrite+=str
      if(mesa<mesas_fin-1){
        dataToWrite+='\n';
      }
      //console.log(`...[OK] JRV ${mesa}`);
    }

    fs.writeFile(`scripts/${dataType}.sh`, dataToWrite, 'utf8', function (err) {
      if (err) {
        console.error('...ERROR CREANDO ARCHIVO');
        reject(err);
      } else {
        console.log('...ARCHIVOS CREADOS');
        if(shell.exec(`chmod +x scripts/${dataType}.sh`).code !== 0){
          console.error('Scripts creados sin permisos')
        }
        resolve()
      }
    });

  })
}

function getData(dataType){
  // return new Promise(function(resolve,reject){
    console.log('ADQUIRIENDO DATA DE CNE : ', dataType);
    // if(shell.exec(`./scripts/${dataType}.sh`,{async:true}).code !== 0){
    //   console.log('error')
    //   shell.echo('...ERROR');
    //   shell.exit(1);
    // }
    // shell.exit(0);
    shell.exec(`./scripts/${dataType}.sh`,{async:false})
  // })
}

async function getReport(){
  // var scriptsAlcalde =  await buildScripts('alcalde');
  // var scriptsPresidente =  await buildScripts('presidente');

  var dataAlcalde =  getData('alcalde');
  var dataPresidente =  getData('presidente');
  buildCSV('alcalde');
  buildCSV('presidente');
}

getReport()