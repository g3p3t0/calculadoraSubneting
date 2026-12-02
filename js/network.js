console.log("Arrancando!");

// Fabricar la función para validar la entrada de la IP.
function isValidIp(ip) {

    // Crear la constante octetos que separa la IP por donde esta el ".".
    const octetos = ip.split('.');
    
    // Si hay mas de 4 octetos devuelve "false".
    if (octetos.length !== 4) {
        return false;
    }

    // Bucle que coje cada "trozo" de "octetos", lo pasa a "num" y mira que no sea < 0 o > 255.
    for (const trozo of octetos) {

        // Crear constante num que pasa a número el trozo.
        const num = Number(trozo);

        // Condicional que comprueba que cada trozo no sea < 0 o > 255, si lo es devuelve "false".
        if (num < 0 || num > 255 || trozo === "" || isNaN(num)) { 
            return false; 
        }
    }
    // Devuelve true si todo el codigo se a ejecutado sin "false".
    return true;
}

// Crear la función para pasar una ip a un número entero, para calcular redes y máscaras rápido.
function ipToInt(ip) {
    
    // Crear la constante octetos que separa la IP por donde esta el ".".
    const octetos = ip.split('.');

    // Crear la variable resultado empezando en 0.
    let resultado = 0;

    // Recorrer cada "trozo" de "octetos".
    for (const trozo of octetos) {
        
        // Multiplicar "resultado" por 256 y sumarle "trozo", y guardandolo en "resultado".
        resultado = (resultado * 256) + Number(trozo); 
    }
    // Devolver el resultado de la operación con ">>> 0" para que sea el resultado sin signo.
    return resultado >>> 0;
}

// Crear función para pasar de un número entero a una ip, para cuando se calcule el broadcast o la dirección de red nos pueda devolver una IP.
function intToIp(num) {

    // Desplazar cada octeto al final (>>>) y quedarse solo con el ultimo byte (& 255).
    const octeto1 = (num >>> 24) & 255;
    const octeto2 = (num >>> 16) & 255;
    const octeto3 = (num >>> 8) & 255;
    const octeto4 = (num >>> 0) & 255;

    // Cojer estos bytes/octetos, meterlos en una lista y juntarlos separados por un ".".
    const ip = [octeto1,octeto2,octeto3,octeto4].join(".");

    // Devolver la IP.
    return ip;
}

// Crear funcion para calcular la mascara, la wildcard mask, la dirección red y el broadcast.
function calculateSubnet(ip, cidr) {

    // Convertir la ip a un número entero con la función ipToInt(ip).
    const ipInt = ipToInt(ip);

    // Crear la variable mascara con valor = 0.
    let mascara = 0;
    // Condicional en el que si el cidr es distinto de 0 entonces se invierten todos los bits (~0) y se de desplazan los bits de hosts (32 - cidr) a la izquierda (<<).
    // Se guarda en mascara.
    // Forzar el resultado como entero positivo sin signo.
    if (cidr !== 0) {
        mascara = (~0 << (32 - cidr)) >>> 0;
    }

    // Constante wildcard que invierte la mascara y fuerza el resultado como entero positivo sin signo.
    const wildcard = (~mascara) >>> 0;

    // Constante de red que deja pasar un 1 si tanto el binario de la IP y de la máscara tienen un 1 en esa posición (AND -> &).
    const red = (ipInt & mascara) >>> 0;

    // Constante de broadcast que deja pasar un 1 si en el binario de la red o en de la máscara tienen un 1 (OR -> |)
    const broadcast = (red | wildcard) >>>0;

    // Crear las variables para los hosts y el rango.
    let hostsUtilizables = 0;
    let primerHost = 0;
    let ultimoHost = 0;

    // Condicional con las dos excepciones que serian cidr = 32 , 31.
    if (cidr === 32) {
        hostsUtilizables = 1;
        primerHost = red;
        ultimoHost = red;
    } else if (cidr === 31) {
        hostsUtilizables = 2;
        primerHost = red;
        ultimoHost = broadcast;
    } else {
        // Calcular los hosts utilzables
        hostsUtilizables = 2 ** (32 - cidr) - 2;

        // Calcular el primer host sumando 1 a la red.
        primerHost = (red + 1) >>> 0;

        // Calcular el ultimo host restando 1 al broadcast.
        ultimoHost = (broadcast - 1) >>> 0;
    }


    //Devolver cada resultado pasando por la funcion intToIp().
    return {
        red: intToIp(red),
        broadcast: intToIp(broadcast),
        mascara: intToIp(mascara),
        wildcard: intToIp(wildcard),
        primerHost: intToIp(primerHost),
        ultimoHost: intToIp(ultimoHost),
        hostsUtilizables: hostsUtilizables
    }

}


// Crear la función para el filtro de la entrada.
function parseInput(texto) {
    // Eliminar los espacios sobrantes (trim()).
    const limpio = texto.trim()

    // Si el usuario escribe una /.
    if (limpio.includes("/")) {
        // Creación de la constante partes, que separa la consulta por la "/".
        const partes = limpio.split("/");
        // Si no hay 2 partes devolver el error/info.
        if (partes.length !== 2) {
            return { error: "Formato: IP/CIDR o IP máscara" };
        }
    
        // Constantes de las diferentes partes
        const ip = partes[0];
        const cidrTexto = partes[1];
        // Pasar el cidrTexto a número.
        const cidr = Number(cidrTexto);

        // Comprovar si la ip es valida.
        if (!isValidIp(ip)) {
            return { error: "Dirección IP no válida" };
        }

        // Si no hay texto, cidr no es un número o cidr es < 0 o > 32, devolver error.
        if (cidrTexto === "" || isNaN(cidr) || cidr < 0 || cidr > 32) {
            return { error: "CIDR debe estar entre 0 y 32" };
        }

        return { ip: ip, cidr: cidr };

    }

    // Si el usuario escribe un " ".
     if (limpio.includes(" ")) {
        // Creación de la constante partes, que separa la consulta por " ".
        const partes = limpio.split(/\s+/);
        // Si no hay 2 partes devolver el error/info.
        if (partes.length !== 2) {
            return { error: "Formato: IP/CIDR o IP máscara" };
        }

        // Constantes de las diferentes partes
        const ip = partes[0];
        const mascaraTexto = partes[1];

        // Comprovar si la ip es valida.
        if (!isValidIp(ip)) {
            return { error: "Dirección IP no válida" };
        }

        // Constante cidr con la máscara que introduce el usuario pasado por la función maskToCidr().
        const cidr = maskToCidr(mascaraTexto)
        
         if (cidr === null) {
            return { error: "Máscara de subred no válida" };
        }
        return { ip: ip, cidr: cidr };
     }

     return { error: "Formato: IP/CIDR o IP máscara" };
}

// Crear funcion para acabar de tener toda la info que quiero de la IP.
function getIpInfo(ip) {
    // Separar cada octeto por donde esta el '.'.
    const octeto = ip.split('.');

    // Primer y segundo octeto.
    const primero = Number(octeto[0]);
    const segundo = Number(octeto[1]);

    // Definir la variable clase.
    let clase = "Clase Reservada";

    // Calcular la de que clase es.
    if (primero >= 1 && primero <= 126) {
        clase = "Clase A";
    } else if (primero === 127) {
        clase = "Loopback";
    } else if (primero >= 128 && primero <= 191) {
        clase = "Clase B";
    } else if (primero >= 192 && primero <= 223) {
        clase = "Clase C";
    } else if (primero >= 224 && primero <= 239) {
        clase = "Clase D (Multicast)";
    } else if (primero >= 240 && primero <= 255) {
        clase = "Clase E (Experimental";
    }
    
    // Definir la variable tipo por si es pública, privada o loopback.
    let tipo = "Red pública"

    // Calcular el tipo de red.
    if (primero === 127) {
        tipo = "Loopback"
    } else if ((primero === 10) || (primero === 172 && segundo >= 16 && segundo <= 31) || primero === 192 && segundo === 168) {
        tipo = "Red privada";
    }

    return { clase: clase, tipo: tipo }

}

// Crear una función para poder también introducir el formato "IP mascara" y convertir la máscara decimal a cidr.
function maskToCidr(mask) {
    // Comprovar que es una mascara valida con isValidIp(mask)
    if (!isValidIp(mask)) {
        return null;
    }

    // Pasar la mascara a un binario de 32 bits.
    const binario = ipToInt(mask).toString(2).padStart(32, "0");

    // No puede haver un 0 antes de un 1.
    if (binario.includes("01")) {
        return null;
    }

    // Encontrar el primer 0.
    const primerCero = binario.indexOf("0");

    // Si no hay ceros devuelve 32
    if (primerCero === -1) {
        mask = 32;
        return mask;
    }
    return primerCero;
} 

