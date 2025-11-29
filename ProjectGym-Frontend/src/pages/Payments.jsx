import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PaymentCard from '../components/PaymentCard';

function Payments() {
  const [pagos, setPagos] = useState([]);
  const [membresias, setMembresias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPago, setEditingPago] = useState(null);
  const { user } = useAuth();

  // Estados y métodos de pago
  const ESTADOS_PAGO = ['PENDIENTE', 'COMPLETADO', 'FALLIDO', 'CANCELADO', 'REEMBOLSADO'];
  const METODOS_PAGO = ['EFECTIVO', 'TARJETA', 'TRANSFERENCIA'];

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      console.log('🔄 Cargando datos de pagos...');
      
      const [pagosData, membresiasData] = await Promise.all([
        api.getPagos(),
        api.getMembresias()
      ]);
      
      setPagos(pagosData);
      setMembresias(membresiasData);
      
      console.log('✅ Datos cargados exitosamente');
      console.log('📊 Pagos cargados:', pagosData.length);
      console.log('🏷️ Membresías cargadas:', membresiasData.length);
      
    } catch (err) {
      setError('Error cargando datos: ' + err.message);
      console.error('❌ Error details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreatePago = async (pagoData) => {
    try {
      await api.createPago(pagoData);
      await loadData();
      setShowModal(false);
      alert('✅ Pago creado exitosamente');
    } catch (error) {
      console.error('Error creating pago:', error);
      alert('❌ Error al crear pago: ' + error.message);
    }
  };

  const handleUpdatePago = async (pagoId, pagoData) => {
    try {
      await api.updatePago(pagoId, pagoData);
      await loadData();
      setShowModal(false);
      setEditingPago(null);
      alert('✅ Pago actualizado exitosamente');
    } catch (error) {
      console.error('Error updating pago:', error);
      alert('❌ Error al actualizar pago: ' + error.message);
    }
  };

  const handleDeletePago = async (pagoId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar este pago? Esta acción no se puede deshacer.')) {
      return;
    }
    
    try {
      await api.deletePago(pagoId);
      await loadData();
      alert('✅ Pago eliminado exitosamente');
    } catch (error) {
      console.error('Error deleting pago:', error);
      alert('❌ Error al eliminar pago: ' + error.message);
    }
  };

  // Calcular estadísticas
  const estadisticas = {
    total: pagos.length,
    completados: pagos.filter(p => p.estado === 'COMPLETADO').length,
    pendientes: pagos.filter(p => p.estado === 'PENDIENTE').length,
    totalRecaudado: pagos
      .filter(p => p.estado === 'COMPLETADO')
      .reduce((sum, p) => sum + (p.monto || 0), 0)
  };

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h3>Cargando información de pagos...</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header */}
      <div style={{ marginBottom: '30px' }}>
        <h1>Gestión de Pagos</h1>
        <p style={{ color: '#666', fontSize: '16px' }}>
          Administra y monitorea todos los pagos del sistema. Registra nuevos pagos, actualiza estados y realiza seguimiento financiero.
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

      {/* Estadísticas */}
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
          <h3 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>Total Pagos</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#3498db', margin: 0 }}>
            {estadisticas.total}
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
          <h3 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>Completados</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#27ae60', margin: 0 }}>
            {estadisticas.completados}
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
          <h3 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>Pendientes</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#f39c12', margin: 0 }}>
            {estadisticas.pendientes}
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
          <h3 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>Total Recaudado</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#9b59b6', margin: 0 }}>
            ${estadisticas.totalRecaudado.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Botones de acción */}
      <div style={{ 
        marginBottom: '20px', 
        display: 'flex', 
        gap: '10px',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <button 
          onClick={() => setShowModal(true)}
          style={{
            background: '#27ae60',
            color: 'white',
            padding: '10px 20px',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: 'bold'
          }}
        >
          💰 Registrar Nuevo Pago
        </button>
        
        <button 
          onClick={loadData} 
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
          {loading ? '🔄 Actualizando...' : '🔄 Actualizar Lista'}
        </button>
      </div>

      {/* Lista de pagos */}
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
                {pagos.length} {pagos.length === 1 ? 'pago registrado' : 'pagos registrados'}
              </h3>
            </div>

            <div style={{ display: 'grid', gap: '20px' }}>
              {pagos.map(pago => (
                <div key={pago.idPago} style={{
                  padding: '25px',
                  border: '2px solid #e9ecef',
                  borderRadius: '12px',
                  background: 'white',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  position: 'relative'
                }}>
                  {/* Botones de acción */}
                  <div style={{
                    position: 'absolute',
                    top: '15px',
                    left: '15px',
                    display: 'flex',
                    gap: '8px'
                  }}>
                    <button
                      onClick={() => {
                        setEditingPago(pago);
                        setShowModal(true);
                      }}
                      style={{
                        background: '#3498db',
                        color: 'white',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => handleDeletePago(pago.idPago)}
                      style={{
                        background: '#e74c3c',
                        color: 'white',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      🗑️ Eliminar
                    </button>
                  </div>

                  {/* Contenido del PaymentCard integrado */}
                  <div style={{ marginLeft: '120px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                      <div>
                        <h3 style={{ margin: '0 0 5px 0', color: '#2c3e50', fontSize: '20px' }}>
                          Pago #{pago.idPago}
                        </h3>
                        {pago.tipoMembresia && (
                          <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>{pago.tipoMembresia}</p>
                        )}
                      </div>
                      <span style={{
                        background: pago.estado === 'COMPLETADO' ? '#d4edda' : 
                                   pago.estado === 'PENDIENTE' ? '#fff3cd' : 
                                   pago.estado === 'FALLIDO' ? '#f8d7da' : '#e2e3e5',
                        color: pago.estado === 'COMPLETADO' ? '#155724' : 
                              pago.estado === 'PENDIENTE' ? '#856404' : 
                              pago.estado === 'FALLIDO' ? '#721c24' : '#383d41',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        border: `1px solid ${
                          pago.estado === 'COMPLETADO' ? '#c3e6cb' : 
                          pago.estado === 'PENDIENTE' ? '#ffeaa7' : 
                          pago.estado === 'FALLIDO' ? '#f5c6cb' : '#d6d8db'
                        }`
                      }}>
                        {pago.estado}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                      <div>
                        <strong>💰 Monto:</strong><br />
                        <span style={{ color: '#27ae60', fontWeight: 'bold', fontSize: '18px' }}>
                          ${pago.monto?.toLocaleString()}
                        </span>
                      </div>
                      
                      <div>
                        <strong>📅 Fecha:</strong><br />
                        {new Date(pago.fecha).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                      
                      <div>
                        <strong>💳 Método:</strong><br />
                        <span style={{ textTransform: 'capitalize' }}>{pago.metodoPago?.toLowerCase()}</span>
                      </div>
                      
                      {pago.referencia && (
                        <div>
                          <strong>🔢 Referencia:</strong><br />
                          <code style={{ background: '#f8f9fa', padding: '2px 6px', borderRadius: '3px', fontSize: '12px' }}>
                            {pago.referencia}
                          </code>
                        </div>
                      )}
                    </div>

                    {/* Información adicional */}
                    <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #e9ecef' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', fontSize: '12px', color: '#666' }}>
                        <div>
                          <strong>📝 Creado:</strong><br />
                          {new Date(pago.fechaCreacion).toLocaleString('es-ES', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                        
                        {pago.fechaActualizacion && (
                          <div>
                            <strong>🔄 Actualizado:</strong><br />
                            {new Date(pago.fechaActualizacion).toLocaleString('es-ES', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Información del usuario */}
                    {(pago.nombreUsuario || pago.emailUsuario) && (
                      <div style={{ 
                        marginTop: '15px', 
                        padding: '10px',
                        background: '#f8f9fa',
                        borderRadius: '6px',
                        borderLeft: '4px solid #3498db'
                      }}>
                        <div style={{ fontSize: '14px' }}>
                          <strong>👤 Usuario:</strong> {pago.nombreUsuario}
                          {pago.emailUsuario && (
                            <span style={{ display: 'block', color: '#666', fontSize: '12px' }}>
                              📧 {pago.emailUsuario}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px',
            color: '#666',
            background: 'white',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h3>No hay pagos registrados</h3>
            <p>No se han encontrado pagos en el sistema.</p>
            <button 
              onClick={() => setShowModal(true)}
              style={{
                background: '#27ae60',
                color: 'white',
                padding: '10px 20px',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                marginTop: '15px'
              }}
            >
              💰 Registrar el Primer Pago
            </button>
          </div>
        )}
      </div>

      {/* Modal para crear/editar pago */}
      {showModal && (
        <PagoModal
          pago={editingPago}
          membresias={membresias}
          estadosPago={ESTADOS_PAGO}
          metodosPago={METODOS_PAGO}
          onSave={editingPago ? 
            (data) => handleUpdatePago(editingPago.idPago, data) : 
            handleCreatePago
          }
          onClose={() => {
            setShowModal(false);
            setEditingPago(null);
          }}
        />
      )}
    </div>
  );
}

// Componente Modal para crear/editar pago
function PagoModal({ pago, membresias, estadosPago, metodosPago, onSave, onClose }) {
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    monto: 0,
    estado: 'PENDIENTE',
    metodoPago: 'EFECTIVO',
    referencia: '',
    idMembresia: ''
  });

  useEffect(() => {
    if (pago) {
      setFormData({
        fecha: pago.fecha || new Date().toISOString().split('T')[0],
        monto: pago.monto || 0,
        estado: pago.estado || 'PENDIENTE',
        metodoPago: pago.metodoPago || 'EFECTIVO',
        referencia: pago.referencia || '',
        idMembresia: pago.idMembresia || ''
      });
    }
  }, [pago]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validar que se seleccione una membresía
    if (!formData.idMembresia) {
      alert('Por favor selecciona una membresía');
      return;
    }

    onSave(formData);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        background: 'white',
        padding: '25px',
        borderRadius: '12px',
        width: '90%',
        maxWidth: '500px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
        border: '2px solid #3498db'
      }}>
        <h2 style={{ margin: '0 0 20px 0', color: '#2c3e50' }}>
          {pago ? '✏️ Editar Pago' : '💰 Registrar Nuevo Pago'}
        </h2>
        
        <form onSubmit={handleSubmit}>
          {/* Select de Membresía */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#2c3e50' }}>
              Membresía *
            </label>
            <select
              value={formData.idMembresia}
              onChange={(e) => setFormData({...formData, idMembresia: parseInt(e.target.value)})}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
              required
            >
              <option value="">Seleccionar membresía</option>
              {membresias.map(membresia => (
                <option key={membresia.idMembresia} value={membresia.idMembresia}>
                  {membresia.tipo} - {membresia.nombreUsuario}
                </option>
              ))}
            </select>
          </div>

          {/* Monto */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#2c3e50' }}>
              Monto *
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.monto}
              onChange={(e) => setFormData({...formData, monto: parseFloat(e.target.value)})}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
              required
            />
          </div>

          {/* Fecha */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#2c3e50' }}>
              Fecha *
            </label>
            <input
              type="date"
              value={formData.fecha}
              onChange={(e) => setFormData({...formData, fecha: e.target.value})}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
              required
            />
          </div>

          {/* Método de Pago */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#2c3e50' }}>
              Método de Pago *
            </label>
            <select
              value={formData.metodoPago}
              onChange={(e) => setFormData({...formData, metodoPago: e.target.value})}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
              required
            >
              {metodosPago.map(metodo => (
                <option key={metodo} value={metodo}>
                  {metodo}
                </option>
              ))}
            </select>
          </div>

          {/* Estado */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#2c3e50' }}>
              Estado *
            </label>
            <select
              value={formData.estado}
              onChange={(e) => setFormData({...formData, estado: e.target.value})}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
              required
            >
              {estadosPago.map(estado => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </select>
          </div>

          {/* Referencia */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#2c3e50' }}>
              Referencia
            </label>
            <input
              type="text"
              value={formData.referencia}
              onChange={(e) => setFormData({...formData, referencia: e.target.value})}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px'
              }}
              placeholder="Número de transacción o referencia"
            />
          </div>

          {/* Botones */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 20px',
                background: '#95a5a6',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              ❌ Cancelar
            </button>
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                background: '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              {pago ? '💾 Actualizar' : '💾 Registrar'} Pago
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Payments;