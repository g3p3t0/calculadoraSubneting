// Constantes que localizan las etiquetas en el HTML.
const errorMsg = document.getElementById("error-msg");
const resultados = document.getElementById("resultados");

const ipInput = document.getElementById("ip-input");
const valRed = document.getElementById("val-red");
const valBroadcast = document.getElementById("val-broadcast");
const valMascara = document.getElementById("val-mascara");
const valWildcard = document.getElementById("val-wildcard");
const valPrimerHost = document.getElementById("val-primer-host");
const valUltimoHost = document.getElementById("val-ultimo-host");
const valHosts = document.getElementById("val-hosts");

const valClase = document.getElementById("badge-clase");
const valTipo = document.getElementById("badge-tipo");
const valCidr = document.getElementById("badge-cidr");

// Crear una función que lee, calcula y actualiza la pantalla.
function actualizar() {
    // Si esta vacio que no salgan errores ni nada.
    if (ipInput.value.trim() === "") {
        errorMsg.style.display = "none";
        resultados.style.display = "none";
        return;
    }
    const datos = parseInput(ipInput.value);

    // Condicional por si aun el valor introducido no es valido.
    if (datos.error) {
        errorMsg.textContent = datos.error;
        errorMsg.style.display = "block";
        resultados.style.display = "none";
        return;
    }

    errorMsg.style.display = "none";
    resultados.style.display = "block";

    // Si es valido, calculamos con el network.js.
    const subred = calculateSubnet(datos.ip, datos.cidr)

    // Ponemos el resultado dentro del HTML de las tarjetas. 
    valRed.textContent = subred.red;
    valBroadcast.textContent = subred.broadcast;
    valMascara.textContent = subred.mascara;
    valWildcard.textContent = subred.wildcard;
    valPrimerHost.textContent = subred.primerHost;
    valUltimoHost.textContent = subred.ultimoHost;
    valHosts.textContent = subred.hostsUtilizables;

    // Sacar la constante donde esta la info de las pildoras.
    const info = getIpInfo(datos.ip)
    // Ponemos el resultado dentro del HTML de las pildoras.
    valClase.textContent = info.clase;
    valTipo.textContent = info.tipo;
    valCidr.textContent = "/" + datos.cidr;

}

// Para que cada vez que se escriba una tecla se actualice.
ipInput.addEventListener("input", actualizar);

