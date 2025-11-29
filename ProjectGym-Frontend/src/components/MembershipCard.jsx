import React from 'react';
import StatusBadge from './StatusBadge';

const MembershipCard = ({ membresia, onEdit, onDelete, showActions = false }) => {
  // Calcular días restantes
  const calcularDiasRestantes = () => {
    if (!membresia.fechaFin) return null;
    
    const hoy = new Date();
    const fechaFin = new Date(membresia.fechaFin);
    const diffTime = fechaFin - hoy;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };

  const diasRestantes = calcularDiasRestantes();
  
  // Formatear fecha
  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      {/* Header con tipo y estado */}
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-bold text-gray-800">{membresia.tipo}</h3>
        <StatusBadge status={membresia.estado} type="membresia" />
      </div>

      {/* Información de la membresía */}
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="text-gray-600">Inicio:</span>
          <span className="font-medium">{formatearFecha(membresia.fechaInicio)}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Vencimiento:</span>
          <span className="font-medium">{formatearFecha(membresia.fechaFin)}</span>
        </div>

        {diasRestantes !== null && (
          <div className="flex justify-between">
            <span className="text-gray-600">Días restantes:</span>
            <span className={`font-medium ${
              diasRestantes <= 7 ? 'text-red-600' : 
              diasRestantes <= 30 ? 'text-yellow-600' : 'text-green-600'
            }`}>
              {diasRestantes} días
            </span>
          </div>
        )}

        <div className="flex justify-between">
          <span className="text-gray-600">Duración:</span>
          <span className="font-medium">{membresia.duracionDias} días</span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Precio:</span>
          <span className="font-medium text-green-600">
            ${membresia.precio?.toLocaleString()}
          </span>
        </div>

        {/* Información del usuario (si está disponible) */}
        {membresia.nombreUsuario && (
          <div className="border-t pt-3 mt-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Usuario:</span>
              <span className="font-medium">{membresia.nombreUsuario}</span>
            </div>
            {membresia.emailUsuario && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Email:</span>
                <span className="text-gray-600">{membresia.emailUsuario}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Acciones (solo para admin) */}
      {showActions && (
        <div className="flex space-x-2 mt-4 pt-4 border-t">
          <button
            onClick={() => onEdit(membresia)}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors"
          >
            Editar
          </button>
          <button
            onClick={() => onDelete(membresia)}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded transition-colors"
          >
            Eliminar
          </button>
        </div>
      )}
    </div>
  );
};

export default MembershipCard;