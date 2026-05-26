import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';

// Estados posibles del flujo
const WORKFLOW_STATES = {
  UPLOAD: 'upload',
  PROCESSING_MAKE: 'processing_make',
  VALIDATING: 'validating',
  SENDING_PA: 'sending_pa',
  SUCCESS: 'success',
  ERROR: 'error',
};

function Workflow({ isConfigured }) {
  const [state, setState] = useState(WORKFLOW_STATES.UPLOAD);
  const [selectedFile, setSelectedFile] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [validatedData, setValidatedData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const dragRef = useRef(null);

  // Validar que la aplicación esté configurada
  if (!isConfigured) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 text-center">
          <div className="text-4xl mb-3">⚠️</div>
          <h2 className="text-xl font-bold text-amber-900 mb-2">
            Configuración Requerida
          </h2>
          <p className="text-amber-800 mb-4">
            Por favor configura las URLs de Make.com y Power Automate antes de
            usar el flujo de trabajo.
          </p>
          <Link
            to="/settings"
            className="inline-block px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg transition"
          >
            Ir a Configuración
          </Link>
        </div>
      </div>
    );
  }

  // Manejo de Drag & Drop
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current?.classList.add('border-blue-500', 'bg-blue-50');
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current?.classList.remove('border-blue-500', 'bg-blue-50');
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current?.classList.remove('border-blue-500', 'bg-blue-50');

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type === 'application/pdf') {
        setSelectedFile(file);
      } else {
        setError('Por favor selecciona un archivo PDF');
      }
    }
  };

  // Upload PDF a Make
  const handleUploadToMake = async () => {
    if (!selectedFile) {
      setError('No hay archivo seleccionado');
      return;
    }

    setLoading(true);
    setError(null);
    setState(WORKFLOW_STATES.PROCESSING_MAKE);

    try {
      // Obtener la ruta del archivo desde el objeto File
      const filePath = selectedFile.path || selectedFile.webkitRelativePath;

      if (!filePath) {
        throw new Error(
          'No se pudo obtener la ruta del archivo. Intenta seleccionar el archivo nuevamente.'
        );
      }

      const result = await window.electron.sendPdfToMake(filePath);

      if (result.success) {
        setExtractedData(result.extractedData);
        setValidatedData(JSON.parse(JSON.stringify(result.extractedData)));
        setState(WORKFLOW_STATES.VALIDATING);
      } else {
        setError(result.error || 'Error al enviar el archivo a Make.com');
        setState(WORKFLOW_STATES.ERROR);
      }
    } catch (err) {
      console.error('Error:', err);
      setError(err.message || 'Error desconocido');
      setState(WORKFLOW_STATES.ERROR);
    } finally {
      setLoading(false);
    }
  };

  // Actualizar datos validados
  const handleUpdateField = (key, value) => {
    setValidatedData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Enviar a Power Automate
  const handleSendToPowerAutomate = async () => {
    setLoading(true);
    setError(null);
    setState(WORKFLOW_STATES.SENDING_PA);

    try {
      const result = await window.electron.sendToPowerAutomate(validatedData);

      if (result.success) {
        setSuccessMessage(result.message || 'Datos enviados exitosamente');
        setState(WORKFLOW_STATES.SUCCESS);
      } else {
        setError(result.error || 'Error al enviar los datos');
        setState(WORKFLOW_STATES.ERROR);
      }
    } catch (err) {
      console.error('Error:', err);
      setError(err.message || 'Error desconocido');
      setState(WORKFLOW_STATES.ERROR);
    } finally {
      setLoading(false);
    }
  };

  // Reintentar después de error
  const handleRetry = () => {
    setState(WORKFLOW_STATES.VALIDATING);
    setError(null);
  };

  // Terminar y volver al inicio
  const handleFinish = () => {
    setState(WORKFLOW_STATES.UPLOAD);
    setSelectedFile(null);
    setExtractedData(null);
    setValidatedData(null);
    setError(null);
    setSuccessMessage('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div
            className={`flex items-center space-x-2 ${
              [
                WORKFLOW_STATES.UPLOAD,
                WORKFLOW_STATES.PROCESSING_MAKE,
                WORKFLOW_STATES.VALIDATING,
                WORKFLOW_STATES.SENDING_PA,
                WORKFLOW_STATES.SUCCESS,
              ].includes(state)
                ? 'text-blue-600'
                : 'text-gray-400'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
              1
            </div>
            <span className="font-medium">Cargar PDF</span>
          </div>

          <div className="flex-1 h-0.5 mx-4 bg-gray-300"></div>

          <div
            className={`flex items-center space-x-2 ${
              [
                WORKFLOW_STATES.PROCESSING_MAKE,
                WORKFLOW_STATES.VALIDATING,
                WORKFLOW_STATES.SENDING_PA,
                WORKFLOW_STATES.SUCCESS,
              ].includes(state)
                ? 'text-blue-600'
                : 'text-gray-400'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
              2
            </div>
            <span className="font-medium">Procesar en Make</span>
          </div>

          <div className="flex-1 h-0.5 mx-4 bg-gray-300"></div>

          <div
            className={`flex items-center space-x-2 ${
              [
                WORKFLOW_STATES.VALIDATING,
                WORKFLOW_STATES.SENDING_PA,
                WORKFLOW_STATES.SUCCESS,
              ].includes(state)
                ? 'text-blue-600'
                : 'text-gray-400'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
              3
            </div>
            <span className="font-medium">Validar</span>
          </div>

          <div className="flex-1 h-0.5 mx-4 bg-gray-300"></div>

          <div
            className={`flex items-center space-x-2 ${
              [WORKFLOW_STATES.SENDING_PA, WORKFLOW_STATES.SUCCESS].includes(
                state
              )
                ? 'text-blue-600'
                : 'text-gray-400'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
              4
            </div>
            <span className="font-medium">Enviar</span>
          </div>
        </div>
      </div>

      {/* STEP 1: Upload PDF */}
      {state === WORKFLOW_STATES.UPLOAD && (
        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Cargar Archivo PDF
          </h2>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
              <p className="font-medium">Error: {error}</p>
            </div>
          )}

          {/* Drag & Drop Area */}
          <div
            ref={dragRef}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center transition-colors cursor-pointer hover:border-blue-500 hover:bg-blue-50"
          >
            <div className="text-5xl mb-4">📄</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Arrastra tu archivo PDF aquí
            </h3>
            <p className="text-gray-600 mb-4">o</p>
            <label className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg cursor-pointer transition">
              Seleccionar archivo
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    setSelectedFile(e.target.files[0]);
                  }
                }}
                className="hidden"
              />
            </label>
          </div>

          {selectedFile && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800">
                <strong>Archivo seleccionado:</strong> {selectedFile.name}
              </p>
              <p className="text-sm text-green-700">
                Tamaño: {(selectedFile.size / 1024).toFixed(2)} KB
              </p>
            </div>
          )}

          <div className="mt-8 flex justify-end">
            <button
              onClick={handleUploadToMake}
              disabled={!selectedFile || loading}
              className="px-8 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition disabled:cursor-not-allowed"
            >
              {loading ? 'Procesando...' : 'Enviar a Make.com'}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Processing Make */}
      {state === WORKFLOW_STATES.PROCESSING_MAKE && (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-900">
            Procesando archivo en Make.com...
          </h2>
          <p className="mt-2 text-gray-600">
            Esto puede tomar unos momentos. Por favor, espera.
          </p>
        </div>
      )}

      {/* STEP 3: Validate Data */}
      {state === WORKFLOW_STATES.VALIDATING && validatedData && (
        <div className="bg-white rounded-lg shadow">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">
              Validar y Editar Datos
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Revisa los datos extraídos. Puedes editar cualquier campo si es
              necesario.
            </p>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            {extractedData && (
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-2">
                  Datos originales extraídos:
                </h3>
                <pre className="text-xs text-blue-800 overflow-auto max-h-32">
                  {JSON.stringify(extractedData, null, 2)}
                </pre>
              </div>
            )}

            <div className="space-y-4">
              {validatedData &&
                Object.entries(validatedData).map(([key, value]) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                      {key}
                    </label>
                    <input
                      type="text"
                      value={value || ''}
                      onChange={(e) =>
                        handleUpdateField(key, e.target.value)
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ))}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-4">
            <button
              onClick={handleFinish}
              className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
            >
              Cancelar
            </button>
            <button
              onClick={handleSendToPowerAutomate}
              disabled={loading}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-lg transition disabled:cursor-not-allowed"
            >
              {loading ? 'Enviando...' : 'Confirmar y Ejecutar Flujo'}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Sending to Power Automate */}
      {state === WORKFLOW_STATES.SENDING_PA && (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-900">
            Enviando a Power Automate...
          </h2>
          <p className="mt-2 text-gray-600">
            Los datos se están enviando a tu flujo. Por favor, espera.
          </p>
        </div>
      )}

      {/* STEP 5: Success */}
      {state === WORKFLOW_STATES.SUCCESS && (
        <div className="bg-white rounded-lg shadow p-8">
          <div className="text-center">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">¡Éxito!</h2>
            <p className="text-gray-600 mb-6">{successMessage}</p>
            <p className="text-sm text-gray-500 mb-8">
              El flujo de Power Automate se ha ejecutado correctamente.
            </p>
          </div>

          <div className="flex justify-center">
            <button
              onClick={handleFinish}
              className="px-8 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
            >
              Terminar y Cargar Otro Archivo
            </button>
          </div>
        </div>
      )}

      {/* Error State */}
      {state === WORKFLOW_STATES.ERROR && (
        <div className="bg-white rounded-lg shadow p-8">
          <div className="text-center">
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-2xl font-bold text-red-600 mb-2">Error</h2>
            <p className="text-gray-600 mb-6 break-words">{error}</p>
          </div>

          <div className="flex justify-center space-x-4">
            <button
              onClick={handleRetry}
              className="px-8 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
            >
              Reintentar Envío
            </button>
            <button
              onClick={handleFinish}
              className="px-8 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
            >
              Volver al Inicio
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Workflow;
