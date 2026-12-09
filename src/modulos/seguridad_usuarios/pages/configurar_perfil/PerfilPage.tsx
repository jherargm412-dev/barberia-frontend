import PersonIdentity from '../../../../shared/components/PersonIdentity';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import { useEffect, useState } from 'react';
import { obtenerError } from '../../../../shared/utils/obtenerError';
import PageHeader from '../../../../shared/components/PageHeader';
import { consultarPerfil } from '../../api/configurar_perfil/perfilApi';
import CambiarContrasenaForm from '../../components/configurar_perfil/CambiarContrasenaForm';
import DatosPersonalesForm from '../../components/configurar_perfil/DatosPersonalesForm';
import InformacionLaboral from '../../components/configurar_perfil/InformacionLaboral';
import SesionesRecientes from '../../components/configurar_perfil/SesionesRecientes';
import { useAuth } from '../../context/iniciar_sesion/useAuth';
import type { Perfil } from '../../types/configurar_perfil';

// 👇 NUEVO IMPORT (CU31) 👇
import OpinionesBarbero from '../../../servicios_reservas/components/consultar_servicios/OpinionesBarbero';

/** CU04 Configurar Perfil Personal: consultar, editar datos y cambiar contraseña. */
export default function PerfilPage() {
  const { refrescarSesion } = useAuth();
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    consultarPerfil()
      .then(setPerfil)
      .catch((err) => setError(obtenerError(err).mensaje));
  }, []);

  function alGuardar(actualizado: Perfil) {
    setPerfil(actualizado);
    refrescarSesion().catch(() => undefined);
  }

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!perfil) return <CircularProgress />;

  return (
    <>
      <PageHeader title="Mi perfil" description="Actualiza tus datos personales y revisa la seguridad de tu cuenta." />
      <Stack direction="row" useFlexGap spacing={1} sx={{ mb: 3, alignItems: 'center', flexWrap: 'wrap', overflowWrap: 'anywhere' }}>
        <PersonIdentity name={perfil.nombre} secondary={perfil.correo} />
        {perfil.roles.map((rol) => (
          <Chip key={rol} label={rol} size="small" color="primary" variant="outlined" />
        ))}
      </Stack>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, alignItems: 'start' }}>
        <Stack spacing={3}>
          <DatosPersonalesForm perfil={perfil} onGuardado={alGuardar} />
          {perfil.empleado && <InformacionLaboral empleado={perfil.empleado} />}
          
          {/* 👇 NUEVO: Si es empleado (barbero), mostramos sus calificaciones 👇 */}
          {perfil.empleado && (
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Mi calificación
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Esto es lo que opinan los clientes sobre tu servicio.
              </Typography>
              <OpinionesBarbero idBarbero={perfil.empleado.idEmpleado} />
            </Paper>
          )}
          {/* 👆 FIN NUEVO 👆 */}
        </Stack>
        <Stack spacing={3}>
          <CambiarContrasenaForm />
          <SesionesRecientes />
        </Stack>
      </Box>
    </>
  );
}