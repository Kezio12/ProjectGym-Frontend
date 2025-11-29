import React from 'react';
import StatusBadge from './StatusBadge';

const PaymentCard = ({ pago, onEdit, onDelete, showActions = false }) => {
  
  // Formatear fecha
  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Formatear fecha y hora
  const formatearFechaHora = (fechaHora) => {
    return new Date(fechaHora).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      {/* Header con ID y estado */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-800">
            Pago #{pago.idPago}
          </h3>
          {pago.tipoMembresia && (
            <p className="text-sm text-gray-600 mt-1">{pago.tipoMembresia}</p>
          )}
        </div>
        <StatusBadge status={pago.estado} type="pago" />
      </div>

      {/* Información del pago */}
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="text-gray-600">Monto:</span>
          <span className="font-medium text-green-600">
            ${pago.monto?.toLocaleString()}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Fecha:</span>
          <span className="font-medium">{formatearFecha(pago.fecha)}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Método:</span>
          <span className="font-medium capitalize">{pago.metodoPago?.toLowerCase()}</span>
        </div>

        {pago.referencia && (
          <div className="flex justify-between">
            <span className="text-gray-600">Referencia:</span>
            <span className="font-medium text-sm">{pago.referencia}</span>
          </div>
        )}

        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Creado:</span>
          <span className="text-gray-500">{formatearFechaHora(pago.fechaCreacion)}</span>
        </div>

        {pago.fechaActualizacion && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Actualizado:</span>
            <span className="text-gray-500">{formatearFechaHora(pago.fechaActualizacion)}</span>
          </div>
        )}

        {/* Información adicional para admin */}
        {(pago.nombreUsuario || pago.emailUsuario) && (
          <div className="border-t pt-3 mt-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Usuario:</span>
              <span className="font-medium">{pago.nombreUsuario}</span>
            </div>
            {pago.emailUsuario && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Email:</span>
                <span className="text-gray-600">{pago.emailUsuario}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Acciones (solo para admin) */}
      {showActions && (
        <div className="flex space-x-2 mt-4 pt-4 border-t">
          <button
            onClick={() => onEdit(pago)}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded transition-colors text-sm"
          >
            Editar
          </button>
          <button
            onClick={() => onDelete(pago)}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded transition-colors text-sm"
          >
            Eliminar
          </button>
        </div>
      )}
    </div>
  );
};

export default PaymentCard;