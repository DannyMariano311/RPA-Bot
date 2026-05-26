const { exec } = require('child_process');

// Esta ruta es la forma estándar de invocar flujos en PAD
const nombreDelFlujo = 'EscribirEnNotas';
const comando = `start ms-powerautomate:/console/flow/run?workflowName=${nombreDelFlujo}`;

console.log('Lanzando la automatización...');

exec(comando, (error, stdout, stderr) => {
    if (error) {
        console.error(`Error al ejecutar el flujo: ${error.message}`);
        return;
    }
    if (stderr) {
        console.error(`Error de sistema: ${stderr}`);
        return;
    }
    console.log('El flujo se ha enviado a ejecución.');
});