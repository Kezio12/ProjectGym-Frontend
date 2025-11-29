import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

function PaymentHistory() {
  const [pagos, setPagos] = useState([]);
  const [membresia, setMembresia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  const loadUserPayments = async () => {
    if (!user?.idUsuario) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      console.log('🔄 Cargando historial de pagos del usuario...');
      
      // Cargar membresía del usuario
      const membresiaData = await api.getMembresiaByUsuarioId(user.idUsuario);
      setMembresia(membresiaData);
      
      // Si tiene membresía, cargar sus pagos
      if (membresiaData && membresiaData.idMembresia) {
        const pagosData = await api.getPagosByMembresiaId(membresiaData.idMembresia);
        setPagos(pagosData);
        console.log('✅ Pagos del usuario cargados:', pagosData.length);
      } else {
        setPagos([]);
        console.log('ℹ️ Usuario no tiene membresía activa');
      }
      
    } catch (err) {
      console.error('❌ Error cargando historial:', err);
      setError('Error cargando tu historial de pagos: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserPayments();
  }, [user]);

  // Función para formatear fecha
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Función para formatear fecha y hora
  const formatDateTime = (dateTimeString) => {
    return new Date(dateTimeString).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Función para obtener color del estado
  const getStatusColor = (estado) => {
    switch(estado) {
      case 'COMPLETADO': return { bg: '#d4edda', text: '#155724', border: '#c3e6cb' };
      case 'PENDIENTE': return { bg: '#fff3cd', text: '#856404', border: '#ffeaa7' };
      case 'FALLIDO': return { bg: '#f8d7da', text: '#721c24', border: '#f5c6cb' };
      case 'CANCELADO': return { bg: '#e2e3e5', text: '#383d41', border: '#d6d8db' };
      case 'REEMBOLSADO': return { bg: '#d1ecf1', text: '#0c5460', border: '#b8daff' };
      default: return { bg: '#f8f9fa', text: '#6c757d', border: '#e9ecef' };
    }
  };

  // Calcular estadísticas personales
  const estadisticasPersonales = {
    total: pagos.length,
    completados: pagos.filter(p => p.estado === 'COMPLETADO').length,
    pendientes: pagos.filter(p => p.estado === 'PENDIENTE').length,
    totalPagado: pagos
      .filter(p => p.estado === 'COMPLETADO')
      .reduce((sum, p) => sum + (p.monto || 0), 0)
  };

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h3>Cargando tu historial de pagos...</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header */}
      <div style={{ marginBottom: '30px' }}>
        <h1>Mi Historial de Pagos</h1>
        <p style={{ color: '#666', fontSize: '16px' }}>
          Hola, <strong>{user?.nombre}</strong>. Aquí puedes consultar el historial completo de tus pagos y el estado de tu membresía.
        </p>
      </div>

      {error && (
        <div style={{ 
          color: 'red', 
          background: '#ffeaea',
          padding: '15px',
          borderRadius: '4px',
          margin: '10px 0',
          border: '1px solid #f5c6cb'
        }}>
          {error}
        </div>
      )}

      {/* Información de Membresía */}
      {membresia ? (
        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginBottom: '30px',
          border: '2px solid #3498db'
        }}>
          <h2 style={{ margin: '0 0 15px 0', color: '#2c3e50' }}>🏷️ Mi Membresía Actual</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <div>
              <strong>Tipo:</strong><br />
              <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#2c3e50' }}>
                {membresia.tipo}
              </span>
            </div>
            <div>
              <strong>Precio:</strong><br />
              <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#27ae60' }}>
                ${membresia.precio?.toLocaleString()}
              </span>
            </div>
            <div>
              <strong>Inicio:</strong><br />
              {formatDate(membresia.fechaInicio)}
            </div>
            <div>
              <strong>Vencimiento:</strong><br />
              {formatDate(membresia.fechaFin)}
            </div>
          </div>
        </div>
      ) : (
        <div style={{
          background: '#fff3cd',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '30px',
          border: '1px solid #ffeaa7'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#856404' }}>⚠️ Sin Membresía Activa</h3>
          <p style={{ margin: 0, color: '#856404' }}>
            Actualmente no tienes una membresía activa. Contacta al administrador para adquirir una.
          </p>
        </div>
      )}

      {/* Estadísticas Personales */}
      {membresia && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div style={{
            background: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center',
            border: '2px solid #3498db'
          }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#2c3e50', fontSize: '16px' }}>Total de Pagos</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#3498db', margin: 0 }}>
              {estadisticasPersonales.total}
            </p>
          </div>

          <div style={{
            background: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center',
            border: '2px solid #27ae60'
          }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#2c3e50', fontSize: '16px' }}>Completados</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#27ae60', margin: 0 }}>
              {estadisticasPersonales.completados}
            </p>
          </div>

          <div style={{
            background: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center',
            border: '2px solid #f39c12'
          }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#2c3e50', fontSize: '16px' }}>Pendientes</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#f39c12', margin: 0 }}>
              {estadisticasPersonales.pendientes}
            </p>
          </div>

          <div style={{
            background: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center',
            border: '2px solid #9b59b6'
          }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#2c3e50', fontSize: '16px' }}>Total Pagado</h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#9b59b6', margin: 0 }}>
              ${estadisticasPersonales.totalPagado.toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {/* Lista de Pagos */}
      <div style={{ marginTop: '20px' }}>
        {pagos.length > 0 ? (
          <>
            <div style={{
              background: '#f8f9fa',
              padding: '15px 20px',
              borderRadius: '8px',
              marginBottom: '25px',
              border: '1px solid #e9ecef'
            }}>
              <h3 style={{ margin: 0, color: '#2c3e50' }}>
                {pagos.length} {pagos.length === 1 ? 'pago registrado' : 'pagos registrados'} en tu historial
              </h3>
            </div>

            <div style={{ display: 'grid', gap: '20px' }}>
              {pagos.map(pago => {
                const statusColors = getStatusColor(pago.estado);
                return (
                  <div key={pago.idPago} style={{
                    padding: '25px',
                    border: `2px solid ${statusColors.border}`,
                    borderRadius: '12px',
                    background: 'white',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    position: 'relative'
                  }}>
                    {/* Badge de estado */}
                    <div style={{
                      position: 'absolute',
                      top: '15px',
                      right: '15px',
                      background: statusColors.bg,
                      color: statusColors.text,
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      border: `1px solid ${statusColors.border}`
                    }}>
                      {pago.estado}
                    </div>

                    {/* Información del pago */}
                    <div style={{ marginRight: '120px' }}>
                      <h3 style={{ margin: '0 0 15px 0', color: '#2c3e50', fontSize: '20px' }}>
                        Pago #{pago.idPago}
                      </h3>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '15px' }}>
                        <div>
                          <strong>💰 Monto:</strong><br />
                          <span style={{ color: '#27ae60', fontWeight: 'bold', fontSize: '18px' }}>
                            ${pago.monto?.toLocaleString()}
                          </span>
                        </div>
                        
                        <div>
                          <strong>📅 Fecha de Pago:</strong><br />
                          {formatDate(pago.fecha)}
                        </div>
                        
                        <div>
                          <strong>💳 Método:</strong><br />
                          <span style={{ textTransform: 'capitalize' }}>{pago.metodoPago?.toLowerCase()}</span>
                        </div>
                        
                        {pago.referencia && (
                          <div>
                            <strong>🔢 Referencia:</strong><br />
                            <code style={{ 
                              background: '#f8f9fa', 
                              padding: '4px 8px', 
                              borderRadius: '4px', 
                              fontSize: '12px',
                              fontFamily: 'monospace'
                            }}>
                              {pago.referencia}
                            </code>
                          </div>
                        )}
                      </div>

                      {/* Información de timestamps */}
                      <div style={{ 
                        marginTop: '15px', 
                        paddingTop: '15px', 
                        borderTop: '1px solid #e9ecef',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '10px',
                        fontSize: '13px',
                        color: '#666'
                      }}>
                        <div>
                          <strong>📝 Registrado:</strong><br />
                          {formatDateTime(pago.fechaCreacion)}
                        </div>
                        
                        {pago.fechaActualizacion && pago.fechaActualizacion !== pago.fechaCreacion && (
                          <div>
                            <strong>🔄 Actualizado:</strong><br />
                            {formatDateTime(pago.fechaActualizacion)}
                          </div>
                        )}
                      </div>

                      {/* Información adicional para pagos pendientes */}
                      {pago.estado === 'PENDIENTE' && (
                        <div style={{ 
                          marginTop: '15px',
                          padding: '10px',
                          background: '#fff3cd',
                          borderRadius: '6px',
                          borderLeft: '4px solid #ffc107'
                        }}>
                          <strong>💡 Información:</strong> Este pago está pendiente de confirmación. 
                          Una vez procesado, el estado se actualizará automáticamente.
                        </div>
                      )}

                      {pago.estado === 'FALLIDO' && (
                        <div style={{ 
                          marginTop: '15px',
                          padding: '10px',
                          background: '#f8d7da',
                          borderRadius: '6px',
                          borderLeft: '4px solid #dc3545'
                        }}>
                          <strong>⚠️ Atención:</strong> Este pago no pudo ser procesado. 
                          Por favor, contacta con soporte para más información.
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : membresia ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px',
            color: '#666',
            background: 'white',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h3>No tienes pagos registrados</h3>
            <p>Una vez realices pagos asociados a tu membresía, aparecerán aquí.</p>
          </div>
        ) : null}
      </div>

      {/* Botón de actualizar */}
      {membresia && (
        <div style={{ textAlign: 'center', marginTop: '30px' }}>
          <button 
            onClick={loadUserPayments} 
            disabled={loading}
            style={{
              background: loading ? '#95a5a6' : '#3498db',
              color: 'white',
              padding: '10px 20px',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '14px'
            }}
          >
            {loading ? '🔄 Actualizando...' : '🔄 Actualizar Historial'}
          </button>
        </div>
      )}
    </div>
  );
}

export default PaymentHistory;