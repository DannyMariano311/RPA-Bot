import React, { useState, useEffect } from 'react';

function Settings({ onConfigUpdated }) {
  const [makeWebhookUrl, setMakeWebhookUrl] = useState('');
  const [makeApiKey, setMakeApiKey] = useState('');
  const [powerAutomateUrl, setPowerAutomateUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const config = await window.electron.getConfig();
        setMakeWebhookUrl(config.makeWebhookUrl || '');
        setMakeApiKey(config.makeApiKey || '');
        setPowerAutomateUrl(config.powerAutomateUrl || '');
      } catch (error) {
        console.error('Error loading config:', error);
        setMessage({ type: 'error', text: 'Error al cargar la configuración' });
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, []);

  const handleSave = async () => {
    if (!makeWebhookUrl.trim() || !powerAutomateUrl.trim()) {
      setMessage({ type: 'error', text: 'Por favor completa ambos campos' });
      return;
    }

    setSaving(true);
    try {
      const result = await window.electron.saveConfig({
        makeWebhookUrl,
        makeApiKey,
        powerAutomateUrl,
      });

      if (result.success) {
        setMessage({ type: 'success', text: result.message });
        onConfigUpdated();
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        setMessage({ type: 'error', text: result.error });
      }
    } catch (error) {
      console.error('Error saving config:', error);
      setMessage({ type: 'error', text: 'Error al guardar la configuración' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Cargando configuración...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Configuración</h2>
          <p className="mt-1 text-sm text-gray-600">
            Configura las URLs para integrar Make.com y Power Automate
          </p>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-6">
          {/* Message Alert */}
          {message.text && (
            <div
              className={`p-4 rounded-lg flex items-center space-x-3 ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              <div
                className={`flex-shrink-0 w-5 h-5 rounded-full ${
                  message.type === 'success'
                    ? 'bg-green-400'
                    : 'bg-red-400'
                }`}
              />
              <p className="text-sm font-medium">{message.text}</p>
            </div>
          )}

          {/* Make.com Webhook URL */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              URL del Webhook de Make.com
            </label>
            <input
              type="url"
              value={makeWebhookUrl}
              onChange={(e) => setMakeWebhookUrl(e.target.value)}
              placeholder="https://hook.make.com/..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="mt-1 text-xs text-gray-500">
              Obtén esta URL desde tu escenario de Make.com (Webhook trigger)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              x-make-apikey
            </label>
            <input
              type="text"
              value={makeApiKey}
              onChange={(e) => setMakeApiKey(e.target.value)}
              placeholder="Tu API key de Make.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="mt-1 text-xs text-gray-500">
              Esta clave se enviará solo en el header <code>x-make-apikey</code> para las llamadas a Make.com.
            </p>
          </div>

          {/* Power Automate URL */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              URL del Flujo de Power Automate
            </label>
            <input
              type="url"
              value={powerAutomateUrl}
              onChange={(e) => setPowerAutomateUrl(e.target.value)}
              placeholder="https://prod-123.westeurope.logic.azure.com:443/..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="mt-1 text-xs text-gray-500">
              Obtén esta URL desde el trigger HTTP de tu flujo en Power Automate
            </p>
          </div>

          {/* Divider */}
          <hr className="border-gray-200" />

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition disabled:cursor-not-allowed"
            >
              {saving ? 'Guardando...' : 'Guardar Configuración'}
            </button>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">
          ℹ️ Guía de Configuración
        </h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li>
            <strong>Make.com:</strong> Crea un escenario con un Webhook trigger.
            Copia la URL del webhook.
          </li>
          <li>
            <strong>Power Automate:</strong> Crea un flujo con trigger HTTP y
            copia la URL HTTP POST generada.
          </li>
          <li>
            Ambas URLs son necesarias para que la aplicación funcione
            correctamente.
          </li>
        </ul>
      </div>
    </div>
  );
}

export default Settings;
