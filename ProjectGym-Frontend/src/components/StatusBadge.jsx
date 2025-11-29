import React from 'react';

const StatusBadge = ({ status, type = 'membresia' }) => {
  // Configuración de estilos según tipo y estado
  const getStatusConfig = () => {
    const configs = {
      membresia: {
        ACTIVA: { 
          label: 'Activa', 
          bgColor: 'bg-green-100', 
          textColor: 'text-green-800',
          borderColor: 'border-green-300'
        },
        PROXIMA_VENCER: { 
          label: 'Próxima a vencer', 
          bgColor: 'bg-yellow-100', 
          textColor: 'text-yellow-800',
          borderColor: 'border-yellow-300'
        },
        VENCIDA: { 
          label: 'Vencida', 
          bgColor: 'bg-red-100', 
          textColor: 'text-red-800',
          borderColor: 'border-red-300'
        },
        CANCELADA: { 
          label: 'Cancelada', 
          bgColor: 'bg-gray-100', 
          textColor: 'text-gray-800',
          borderColor: 'border-gray-300'
        },
        PENDIENTE: { 
          label: 'Pendiente', 
          bgColor: 'bg-blue-100', 
          textColor: 'text-blue-800',
          borderColor: 'border-blue-300'
        }
      },
      pago: {
        COMPLETADO: { 
          label: 'Completado', 
          bgColor: 'bg-green-100', 
          textColor: 'text-green-800',
          borderColor: 'border-green-300'
        },
        PENDIENTE: { 
          label: 'Pendiente', 
          bgColor: 'bg-yellow-100', 
          textColor: 'text-yellow-800',
          borderColor: 'border-yellow-300'
        },
        FALLIDO: { 
          label: 'Fallido', 
          bgColor: 'bg-red-100', 
          textColor: 'text-red-800',
          borderColor: 'border-red-300'
        },
        CANCELADO: { 
          label: 'Cancelado', 
          bgColor: 'bg-gray-100', 
          textColor: 'text-gray-800',
          borderColor: 'border-gray-300'
        },
        REEMBOLSADO: { 
          label: 'Reembolsado', 
          bgColor: 'bg-purple-100', 
          textColor: 'text-purple-800',
          borderColor: 'border-purple-300'
        }
      }
    };

    return configs[type]?.[status] || { 
      label: status, 
      bgColor: 'bg-gray-100', 
      textColor: 'text-gray-800',
      borderColor: 'border-gray-300'
    };
  };

  const { label, bgColor, textColor, borderColor } = getStatusConfig();

  return (
    <span 
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
        border ${bgColor} ${textColor} ${borderColor}
      `}
    >
      {label}
    </span>
  );
};

export default StatusBadge;