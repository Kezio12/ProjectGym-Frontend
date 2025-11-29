import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api' // ← IMPORTAR el servicio API

const getRoleName = (idRol) => {
  switch(idRol) {
    case 1: return 'ADMIN';
    case 2: return 'USER';
    case 3: return 'ENTRENADOR';
    default: return 'USER';
  }
};

const getRoleColor = (idRol) => {
  switch(idRol) {
    case 1: return '#e74c3c'; // Rojo para ADMIN
    case 2: return '#3498db'; // Azul para USER  
    case 3: return '#27ae60'; // Verde para Entrenador
    default: return '#95a5a6'; // Gris por defecto
  }
};

function Profile() {
  const { user, logout } = useAuth()
  const [userData, setUserData] = useState(null)
  const [membresia, setMembresia] = useState(null) //Estado para membresía
  const [loading, setLoading] = useState(true)
  const [loadingMembresia, setLoadingMembresia] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    password: ''
  })
  const [message, setMessage] = useState('')
  
  const getFullRoleName = (idRol) => {
    switch(idRol) {
      case 1: return 'Administrador';
      case 2: return 'Usuario';
      case 3: return 'Entrenador';
      default: return 'Usuario';
    }
  };

  // Función para calcular días restantes
  const calcularDiasRestantes = (fechaFin) => {
    if (!fechaFin) return 0;
    const hoy = new Date();
    const fin = new Date(fechaFin);
    const diffTime = fin - hoy;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  // Función para determinar el estado de la membresía
  const getEstadoMembresia = (membresia) => {
    if (!membresia) return 'SIN_MEMBRESIA';
    
    const diasRestantes = calcularDiasRestantes(membresia.fechaFin);
    
    if (membresia.estado === 'CANCELADA') return 'CANCELADA';
    if (membresia.estado === 'EXPIRADA') return 'EXPIRADA';
    if (diasRestantes <= 0) return 'VENCIDA';
    if (diasRestantes <= 7) return 'PRÓXIMA_A_VENCER';
    return 'ACTIVA';
  };

  // Función para obtener color del estado
  const getColorEstado = (estado) => {
    switch(estado) {
      case 'ACTIVA': return '#28a745';
      case 'PRÓXIMA_A_VENCER': return '#ffc107';
      case 'VENCIDA': return '#dc3545';
      case 'CANCELADA': return '#6c757d';
      case 'EXPIRADA': return '#dc3545';
      default: return '#6c757d';
    }
  };

  useEffect(() => {
    loadUserData();
    loadMembresia(); //Cargar membresía
  }, [])

  const loadUserData = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:8080/api/usuarios/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (!response.ok) throw new Error('Error cargando datos del usuario')
      
      const userDataFromApi = await response.json()
      setUserData(userDataFromApi)
      setFormData({
        nombre: userDataFromApi.nombre || '',
        email: userDataFromApi.email || '',
        telefono: userDataFromApi.telefono || '',
        password: ''
      })
    } catch (error) {
      console.error('Error loading user data:', error)
      // Fallback a datos del contexto si falla la API
      setUserData(user)
      setFormData({
        nombre: user?.nombre || '',
        email: user?.email || '',
        telefono: user?.telefono || '',
        password: ''
      })
    } finally {
      setLoading(false)
    }
  }

  // NUEVO: Cargar membresía del usuario
  const loadMembresia = async () => {
    if (!user?.idUsuario) {
      setLoadingMembresia(false);
      return;
    }

    try {
      const membresiaData = await api.getMembresiaByUsuarioId(user.idUsuario);
      setMembresia(membresiaData);
    } catch (error) {
      console.log('Usuario sin membresía o error:', error);
      setMembresia(null);
    } finally {
      setLoadingMembresia(false);
    }
  };

  const handleEdit = () => {
    setEditing(true)
    setMessage('')
  }

  const handleCancel = () => {
    setEditing(false)
    setFormData({
      nombre: userData?.nombre || '',
      email: userData?.email || '',
      telefono: userData?.telefono || '',
      password: ''
    })
    setMessage('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    
    try {
      const token = localStorage.getItem('token')
      
      // Preparar datos para enviar
      const dataToSend = {
        nombre: formData.nombre,
        email: formData.email,
        telefono: formData.telefono,
        idRol: userData.idRol
      }
      
      // Solo incluir password si se proporcionó uno nuevo
      if (formData.password && formData.password.trim() !== '') {
        dataToSend.password = formData.password
      }
      
      const response = await fetch(`http://localhost:8080/api/usuarios/${userData.idUsuario}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(dataToSend)
      })
      
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Error actualizando perfil')
      }
      
      const updatedUser = await response.json()
      
      setMessage('✅ Perfil actualizado correctamente')
      setEditing(false)
      setUserData(updatedUser)
      
      // Actualizar localStorage
      const currentUser = JSON.parse(localStorage.getItem('user'))
      localStorage.setItem('user', JSON.stringify({
        ...currentUser,
        nombre: updatedUser.nombre,
        email: updatedUser.email
      }))
      
      // Recargar la página después de 2 segundos para actualizar el navbar
      setTimeout(() => {
        window.location.reload()
      }, 2000)
      
    } catch (error) {
      console.error('Update error:', error)
      setMessage('❌ Error al actualizar el perfil: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  if (loading) return <div className="container" style={{ textAlign: 'center', padding: '50px' }}>Cargando perfil...</div>

  return (
    <div className="container">
      <div style={{ 
        maxWidth: '600px', 
        margin: '0 auto',
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        {/* Header del perfil */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '30px',
          textAlign: 'center'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            background: 'rgba(255,255,255,0.2)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 15px',
            fontSize: '32px'
          }}>
            👤
          </div>
          <h1 style={{ margin: '0 0 5px 0' }}>{userData?.nombre}</h1>
          <p style={{ margin: 0, opacity: 0.9 }}>{userData?.email}</p>
          <div style={{
            display: 'inline-block',
            background: getRoleColor(userData?.idRol),
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '14px',
            marginTop: '8px',
            fontWeight: 'bold'
          }}>
            {getRoleName(userData?.idRol)}
          </div>
        </div>

        {/* NUEVA SECCIÓN: Membresía */}
        <div style={{ 
          padding: '20px', 
          background: '#f8f9fa',
          borderBottom: '1px solid #dee2e6'
        }}>
          <h3 style={{ margin: '0 0 15px 0', color: '#2c3e50' }}>🏷️ Mi Membresía</h3>
          
          {loadingMembresia ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#6c757d' }}>
              Cargando información de membresía...
            </div>
          ) : membresia ? (
            <div style={{
              background: 'white',
              padding: '15px',
              borderRadius: '8px',
              border: '2px solid #e9ecef'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div>
                  <h4 style={{ margin: '0 0 5px 0', color: '#2c3e50' }}>{membresia.tipo}</h4>
                  <p style={{ margin: 0, color: '#6c757d', fontSize: '14px' }}>
                    ${membresia.precio?.toLocaleString()} - {membresia.duracionDias} días
                  </p>
                </div>
                <span style={{
                  background: getColorEstado(getEstadoMembresia(membresia)),
                  color: 'white',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {getEstadoMembresia(membresia).replace(/_/g, ' ')}
                </span>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '14px' }}>
                <div>
                  <strong>Inicio:</strong><br />
                  {new Date(membresia.fechaInicio).toLocaleDateString()}
                </div>
                <div>
                  <strong>Vencimiento:</strong><br />
                  {new Date(membresia.fechaFin).toLocaleDateString()}
                </div>
              </div>
              
              {getEstadoMembresia(membresia) === 'ACTIVA' && (
                <div style={{ 
                  marginTop: '10px', 
                  padding: '8px',
                  background: '#e8f5e8',
                  borderRadius: '4px',
                  fontSize: '13px',
                  textAlign: 'center'
                }}>
                  ⏳ <strong>{calcularDiasRestantes(membresia.fechaFin)} días restantes</strong>
                </div>
              )}
              
              {getEstadoMembresia(membresia) === 'PRÓXIMA_A_VENCER' && (
                <div style={{ 
                  marginTop: '10px', 
                  padding: '8px',
                  background: '#fff3cd',
                  borderRadius: '4px',
                  fontSize: '13px',
                  textAlign: 'center',
                  color: '#856404'
                }}>
                  ⚠️ <strong>Tu membresía vence en {calcularDiasRestantes(membresia.fechaFin)} días</strong>
                </div>
              )}
            </div>
          ) : (
            <div style={{
              background: 'white',
              padding: '20px',
              borderRadius: '8px',
              textAlign: 'center',
              border: '2px dashed #dee2e6'
            }}>
              <div style={{ fontSize: '32px', marginBottom: '10px' }}>🏷️</div>
              <h4 style={{ margin: '0 0 10px 0', color: '#6c757d' }}>Sin Membresía Activa</h4>
              <p style={{ margin: 0, color: '#6c757d', fontSize: '14px' }}>
                No tienes una membresía activa. Contacta al administrador.
              </p>
            </div>
          )}
        </div>

        {/* Información del usuario */}
        <div style={{ padding: '30px' }}>
          {message && (
            <div style={{
              background: message.includes('✅') ? '#d4edda' : '#f8d7da',
              color: message.includes('✅') ? '#155724' : '#721c24',
              padding: '12px',
              borderRadius: '4px',
              marginBottom: '20px',
              border: `1px solid ${message.includes('✅') ? '#c3e6cb' : '#f5c6cb'}`
            }}>
              {message}
            </div>
          )}

          {!editing ? (
            // Vista de solo lectura
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                <h2 style={{ margin: 0, color: '#2c3e50' }}>Información Personal</h2>
                <button 
                  onClick={handleEdit}
                  style={{
                    background: '#3498db',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  ✏️ Editar Perfil
                </button>
              </div>

              <div style={{ display: 'grid', gap: '20px' }}>
                <div style={{
                  padding: '15px',
                  background: '#f8f9fa',
                  borderRadius: '6px'
                }}>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#6c757d' }}>
                    Nombre Completo
                  </label>
                  <p style={{ margin: 0, fontSize: '16px' }}>{userData?.nombre}</p>
                </div>

                <div style={{
                  padding: '15px',
                  background: '#f8f9fa',
                  borderRadius: '6px'
                }}>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#6c757d' }}>
                    Email
                  </label>
                  <p style={{ margin: 0, fontSize: '16px' }}>{userData?.email}</p>
                </div>

                <div style={{
                  padding: '15px',
                  background: '#f8f9fa',
                  borderRadius: '6px'
                }}>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#6c757d' }}>
                    Teléfono
                  </label>
                  <p style={{ margin: 0, fontSize: '16px' }}>{userData?.telefono || 'No especificado'}</p>
                </div>

                <div style={{
                  padding: '15px',
                  background: '#f8f9fa',
                  borderRadius: '6px'
                }}>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#6c757d' }}>
                    ID de Usuario
                  </label>
                  <p style={{ margin: 0, fontSize: '16px' }}>{userData?.idUsuario}</p>
                </div>

                <div style={{
                  padding: '15px',
                  background: '#f8f9fa',
                  borderRadius: '6px'
                }}>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#6c757d' }}>
                    Rol
                  </label>
                  <p style={{ margin: 0, fontSize: '16px' }}>
                    {getFullRoleName(userData?.idRol)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            // Formulario de edición
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                <h2 style={{ margin: 0, color: '#2c3e50' }}>Editar Perfil</h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    type="button"
                    onClick={handleCancel}
                    style={{
                      background: '#6c757d',
                      color: 'white',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    ❌ Cancelar
                  </button>
                  <button 
                    type="submit"
                    disabled={loading}
                    style={{
                      background: loading ? '#95a5a6' : '#27ae60',
                      color: 'white',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '4px',
                      cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {loading ? '💾 Guardando...' : '💾 Guardar Cambios'}
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#2c3e50' }}>
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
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

                <div>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#2c3e50' }}>
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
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

                <div>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#2c3e50' }}>
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '16px'
                    }}
                    placeholder="Ej: 123-456-7890"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#2c3e50' }}>
                    Nueva Contraseña
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '16px'
                    }}
                    placeholder="Dejar vacío para no cambiar"
                  />
                  <small style={{ color: '#6c757d', display: 'block', marginTop: '5px' }}>
                    Solo completa este campo si deseas cambiar tu contraseña
                  </small>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile