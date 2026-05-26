import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Settings from './Settings';
import Workflow from './Workflow';
import './index.css';

function App() {
  const [isConfigured, setIsConfigured] = useState(false);

  useEffect(() => {
    const checkConfig = async () => {
      const config = await window.electron.getConfig();
      const isValid =
        config.makeWebhookUrl &&
        config.powerAutomateUrl &&
        config.makeWebhookUrl.trim() !== '' &&
        config.powerAutomateUrl.trim() !== '';
      setIsConfigured(isValid);
    };

    checkConfig();
  }, []);

  const handleConfigUpdated = () => {
    setIsConfigured(true);
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Navbar */}
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-8">
                <h1 className="text-2xl font-bold text-blue-600">RPA Bot</h1>
                <div className="flex space-x-4">
                  <Link
                    to="/workflow"
                    className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition"
                  >
                    Flujo de Trabajo
                  </Link>
                  <Link
                    to="/settings"
                    className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition"
                  >
                    Configuración
                  </Link>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {isConfigured ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    <span className="text-sm font-medium">Configurado</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-amber-600">
                    <div className="w-2 h-2 bg-amber-600 rounded-full"></div>
                    <span className="text-sm font-medium">No configurado</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* Routes */}
        <Routes>
          <Route
            path="/"
            element={<Workflow isConfigured={isConfigured} />}
          />
          <Route
            path="/workflow"
            element={<Workflow isConfigured={isConfigured} />}
          />
          <Route
            path="/settings"
            element={<Settings onConfigUpdated={handleConfigUpdated} />}
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
