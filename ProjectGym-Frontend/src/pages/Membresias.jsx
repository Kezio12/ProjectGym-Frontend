import React, { useState, useEffect } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

function Membresias() {
  const [membresias, setMembresias] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [usuariosSinMembresia, setUsuariosSinMembresia] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingMembresia, setEditingMembresia] = useState(null)
  
  const { user } = useAuth()

  // Tipos de membresía predefinidos
  const TIPOS_MEMBRESIA = [
    { tipo: "BÁSICA", duracionDias: 30, precio: 50000 },
    { tipo: "PREMIUM", duracionDias: 30, precio: 80000 },
    { tipo: "ANUAL", duracionDias: 365, precio: 500000 }
  ]

  const loadData = async () => {
    setLoading(true)
    try {
      const [membresiasData, usuariosData] = await Promise.all([
        api.getMembresias(),
        api.getUsers()
      ])
      
      setMembresias(membresiasData)
      setUsuarios(usuariosData)
      
      // Filtrar usuarios sin membresía
      const usuariosConMembresia = new Set(membresiasData.map(m => m.idUsuario))
      const sinMembresia = usuariosData.filter(u => !usuariosConMembresia.has(u.idUsuario))
      setUsuariosSinMembresia(sinMembresia)
      
    } catch (error) {
      console.error('Error loading data:', error)
      alert('Error al cargar los datos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreateMembresia = async (membresiaData) => {
    try {
      await api.createMembresia(membresiaData)
      await loadData()
      setShowModal(false)
      alert('Membresía creada exitosamente')
    } catch (error) {
      console.error('Error creating membresia:', error)
      alert('Error al crear membresía: ' + error.message)
    }
  }

  const handleUpdateMembresia = async (membresiaId, membresiaData) => {
    try {
      await api.updateMembresia(membresiaId, membresiaData)
      await loadData()
      setShowModal(false)
      setEditingMembresia(null)
      alert('Membresía actualizada exitosamente')
    } catch (error) {
      console.error('Error updating membresia:', error)
      alert('Error al actualizar membresía: ' + error.message)
    }
  }

  const handleDeleteMembresia = async (membresiaId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta membresía?')) return
    
    try {
      await api.deleteMembresia(membresiaId)
      await loadData()
      alert('Membresía eliminada exitosamente')
    } catch (error) {
      console.error('Error deleting membresia:', error)
      alert('Error al eliminar membresía: ' + error.message)
    }
  }

  const handleTipoChange = (tipo, setFormData) => {
    const tipoSeleccionado = TIPOS_MEMBRESIA.find(t => t.tipo === tipo)
    if (tipoSeleccionado) {
      setFormData(prev => ({
        ...prev,
        tipo: tipoSeleccionado.tipo,
        precio: tipoSeleccionado.precio,
        duracionDias: tipoSeleccionado.duracionDias,
        estado: 'ACTIVA'
      }))
    }
  }

  if (loading) {
    return (
      <div className="container">
        <p>Cargando membresías...</p>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>Gestión de Membresías</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={() => setShowModal(true)}
          style={{
            background: '#3498db',
            color: 'white',
            padding: '10px 20px',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          + Crear Nueva Membresía
        </button>
      </div>

      {/* Tabla de membresías */}
      <div style={{
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa' }}>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Usuario</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Tipo</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Inicio</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Fin</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Precio</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Estado</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {membresias.map(membresia => (
              <tr key={membresia.idMembresia} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: '12px' }}>
                  <div>
                    <strong>{membresia.nombreUsuario}</strong>
                    <br />
                    <small style={{ color: '#666' }}>{membresia.emailUsuario}</small>
                  </div>
                </td>
                <td style={{ padding: '12px' }}>{membresia.tipo}</td>
                <td style={{ padding: '12px' }}>{new Date(membresia.fechaInicio).toLocaleDateString()}</td>
                <td style={{ padding: '12px' }}>{new Date(membresia.fechaFin).toLocaleDateString()}</td>
                <td style={{ padding: '12px' }}>${membresia.precio?.toLocaleString()}</td>
                <td style={{ padding: '12px' }}>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    background: membresia.estado === 'ACTIVA' ? '#d4edda' : '#f8d7da',
                    color: membresia.estado === 'ACTIVA' ? '#155724' : '#721c24'
                  }}>
                    {membresia.estado || 'ACTIVA'}
                  </span>
                </td>
                <td style={{ padding: '12px' }}>
                  <button
                    onClick={() => {
                      setEditingMembresia(membresia)
                      setShowModal(true)
                    }}
                    style={{
                      background: '#17a2b8',
                      color: 'white',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      marginRight: '5px'
                    }}
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDeleteMembresia(membresia.idMembresia)}
                    style={{
                      background: '#dc3545',
                      color: 'white',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {membresias.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
            <p>No hay membresías registradas</p>
          </div>
        )}
      </div>

      {/* Modal para crear/editar membresía */}
      {showModal && (
        <MembresiaModal
          membresia={editingMembresia}
          usuariosSinMembresia={usuariosSinMembresia}
          tiposMembresia={TIPOS_MEMBRESIA}
          onSave={editingMembresia ? 
            (data) => handleUpdateMembresia(editingMembresia.idMembresia, data) : 
            handleCreateMembresia
          }
          onClose={() => {
            setShowModal(false)
            setEditingMembresia(null)
          }}
          onTipoChange={handleTipoChange}
        />
      )}
    </div>
  )
}

// Componente Modal para crear/editar membresía
function MembresiaModal({ membresia, usuariosSinMembresia, tiposMembresia, onSave, onClose, onTipoChange }) {
  const [formData, setFormData] = useState({
    tipo: '',
    fechaInicio: new Date().toISOString().split('T')[0],
    fechaFin: '',
    precio: 0,
    duracionDias: 0,
    estado: 'ACTIVA',
    idUsuario: ''
  })

  useEffect(() => {
    if (membresia) {
      setFormData({
        tipo: membresia.tipo || '',
        fechaInicio: membresia.fechaInicio || new Date().toISOString().split('T')[0],
        fechaFin: membresia.fechaFin || '',
        precio: membresia.precio || 0,
        duracionDias: membresia.duracionDias || 0,
        estado: membresia.estado || 'ACTIVA',
        idUsuario: membresia.idUsuario || ''
      })
    }
  }, [membresia])

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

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
        padding: '20px',
        borderRadius: '8px',
        width: '90%',
        maxWidth: '500px'
      }}>
        <h2>{membresia ? 'Editar Membresía' : 'Crear Nueva Membresía'}</h2>
        
        <form onSubmit={handleSubmit}>
          {/* Select de Usuario (solo para crear) */}
          {!membresia && (
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Usuario:
              </label>
              <select
                value={formData.idUsuario}
                onChange={(e) => setFormData({...formData, idUsuario: parseInt(e.target.value)})}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                required
              >
                <option value="">Seleccionar usuario</option>
                {usuariosSinMembresia.map(usuario => (
                  <option key={usuario.idUsuario} value={usuario.idUsuario}>
                    {usuario.nombre} - {usuario.email}
                  </option>
                ))}
              </select>
              <small style={{ color: '#666' }}>
                {usuariosSinMembresia.length} usuarios disponibles sin membresía
              </small>
            </div>
          )}

          {/* Select de Tipo de Membresía */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Tipo de Membresía:
            </label>
            <select
              value={formData.tipo}
              onChange={(e) => onTipoChange(e.target.value, setFormData)}
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              required
            >
              <option value="">Seleccionar tipo</option>
              {tiposMembresia.map(tipo => (
                <option key={tipo.tipo} value={tipo.tipo}>
                  {tipo.tipo} - ${tipo.precio.toLocaleString()} - {tipo.duracionDias} días
                </option>
              ))}
            </select>
          </div>

          {/* Campos de fecha */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Fecha Inicio:
            </label>
            <input
              type="date"
              value={formData.fechaInicio}
              onChange={(e) => setFormData({...formData, fechaInicio: e.target.value})}
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
          </div>

          {/* Estado (solo para editar) */}
          {membresia && (
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Estado:
              </label>
              <select
                value={formData.estado}
                onChange={(e) => setFormData({...formData, estado: e.target.value})}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                <option value="ACTIVA">Activa</option>
                <option value="EXPIRADA">Expirada</option>
                <option value="CANCELADA">Cancelada</option>
              </select>
            </div>
          )}

          {/* Información automática */}
          {formData.tipo && (
            <div style={{ 
              background: '#e8f4fd', 
              padding: '10px', 
              borderRadius: '4px', 
              marginBottom: '15px',
              fontSize: '14px'
            }}>
              <p><strong>Información automática:</strong></p>
              <p>Precio: ${formData.precio?.toLocaleString()}</p>
              <p>Duración: {formData.duracionDias} días</p>
              {formData.fechaInicio && formData.duracionDias && (
                <p>Fecha fin calculada: {
                  new Date(new Date(formData.fechaInicio).getTime() + formData.duracionDias * 24 * 60 * 60 * 1000)
                    .toLocaleDateString()
                }</p>
              )}
            </div>
          )}

          {/* Botones */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 20px',
                border: '1px solid #dc3545',
                background: 'white',
                color: '#dc3545',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
              onMouseOver={(e) => {
                e.target.style.background = '#dc3545';
                e.target.style.color = 'white';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'white';
                e.target.style.color = '#dc3545';
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                background: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
              onMouseOver={(e) => e.target.style.background = '#218838'}
              onMouseOut={(e) => e.target.style.background = '#28a745'}
            >
              {membresia ? 'Actualizar' : 'Crear'} Membresía
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Membresias