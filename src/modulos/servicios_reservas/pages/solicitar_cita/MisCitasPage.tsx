import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box'; // 👈 NUEVO IMPORT
import NotificationsIcon from '@mui/icons-material/Notifications'; // 👈 NUEVO IMPORT
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../../shared/components/PageHeader';
import { obtenerError } from '../../../../shared/utils/obtenerError';
import { useAuth } from '../../../seguridad_usuarios';
import { listarMisCitas } from '../../api/solicitar_cita/solicitudesApi';
import EstadoCitaChip from '../../components/gestionar_citas/EstadoCitaChip';
import { PERMISOS_ANTICIPO } from '../../constants/registrar_pago_anticipo';
import { MENSAJES_SOLICITUD } from '../../constants/solicitar_cita';
import type { Cita } from '../../types/gestionar_citas';
import { formatearFecha, formatearMonto } from '../../utils/gestionar_citas/citaForm';
import { horaDe } from '../../utils/solicitar_cita/solicitudForm';
import { http } from '../../../../shared/api/httpClient'; 
import CalificarCitaDialog from '../../components/calificacion/CalificarCitaDialog';

/** CU12 + CU14: las citas del cliente, para pagar el anticipo de las pendientes antes de que venzan. */
export default function MisCitasPage() {
  const navigate = useNavigate();
  const { tienePermiso } = useAuth();
  const [citas, setCitas] = useState<Cita[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // ESTADOS CU31
  const [reservaACalificar, setReservaACalificar] = useState<number | null>(null);
  const [recargarLista, setRecargarLista] = useState(0);

  // ESTADO CU30: para el banner de re-corte
  const [infoRecorte, setInfoRecorte] = useState<{ necesita: boolean; diasRestantes: number } | null>(null);

  useEffect(() => {
    listarMisCitas()
      .then(setCitas)
      .catch((err) => setError(obtenerError(err).mensaje))
      .finally(() => setCargando(false));
  }, [recargarLista]);

  // Petición para saber si el cliente necesita un re-corte
  useEffect(() => {
    http.get<{ necesita: boolean; diasRestantes: number }>('/clientes/necesita-recorte')
      .then(res => setInfoRecorte(res.data))
      .catch(() => setInfoRecorte(null));
  }, []);

  const puedePagar = tienePermiso(PERMISOS_ANTICIPO.PAGAR_PROPIO);

  return (
    <>
      <PageHeader
        title="Mis citas"
        description="Sus citas y el estado del anticipo."
        action={
          <Button variant="contained" onClick={() => navigate('/solicitar-cita')}>
            Solicitar cita
          </Button>
        }
      />

      {/* 👇 PANEL DE NOTIFICACIÓN DE RE-CORTE (CU30) 👇 */}
      {infoRecorte && citas.some(c => c.estado === 'ATENDIDA') && (
        <Paper sx={{ 
          p: 2, 
          mb: 3, 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2, 
          bgcolor: infoRecorte.necesita ? 'info.light' : 'action.hover', // Azul si necesita, gris si no
          border: 1,
          borderColor: infoRecorte.necesita ? 'info.main' : 'divider'
        }}>
          <NotificationsIcon color={infoRecorte.necesita ? 'primary' : 'disabled'} />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {infoRecorte.necesita ? '¡Ya es hora de tu re-corte!' : 'Recordatorio de corte'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {infoRecorte.necesita 
                ? 'Han pasado más de 20 días desde tu último corte. ¡Agenda tu próxima cita!'
                : `Aún no es momento de tu re-corte. Te avisaremos en ${infoRecorte.diasRestantes} días.`}
            </Typography>
          </Box>
          {infoRecorte.necesita && (
            <Button variant="contained" onClick={() => navigate('/solicitar-cita')}>
              Agendar ahora
            </Button>
          )}
        </Paper>
      )}
      {/* 👆 FIN PANEL 👆 */}

      {cargando && <LinearProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      {!cargando && !error && citas.length === 0 && <Alert severity="info">{MENSAJES_SOLICITUD.SIN_CITAS}</Alert>}

      <Stack spacing={2} sx={{ maxWidth: 720 }}>
        {citas.map((c) => {
          const porPagar = c.estado === 'PENDIENTE' && !c.anticipoPagado;
          return (
            <Paper key={c.idReserva} sx={{ p: 2 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
              >
                <Stack spacing={0.5}>
                  <Typography variant="subtitle1">
                    {c.servicio.nombre} · {c.barbero?.nombre ?? 'Sin asignar'}
                  </Typography>
                  <Typography variant="body2">
                    {formatearFecha(c.fecha)} · {c.horaInicio}–{c.horaFin}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                      {c.cubiertaMembresia ? 'Cubierta con créditos de membresía' : `Anticipo ${formatearMonto(c.montoAnticipo)} · ${c.anticipoPagado ? 'pagado' : 'sin pagar'}`}
                  </Typography>
                  {porPagar && c.pagarAntesDe && (
                    <Typography variant="body2" color="warning.main">
                      Pague antes de las {horaDe(c.pagarAntesDe)} o la cita se cancelará
                    </Typography>
                  )}
                </Stack>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <EstadoCitaChip estado={c.estado} />
                  
                  {c.estado === 'ATENDIDA' && (
                    <Button 
                      variant="outlined" 
                      size="small" 
                      color="warning"
                      onClick={() => setReservaACalificar(c.idReserva)}
                    >
                      Calificar
                    </Button>
                  )}

                  {porPagar && puedePagar && (
                    <Button variant="contained" size="small" onClick={() => navigate(`/pagar-anticipo/${c.idReserva}`)}>
                      Pagar anticipo
                    </Button>
                  )}
                </Stack>
              </Stack>
            </Paper>
          );
        })}
      </Stack>

      <CalificarCitaDialog
        abierto={reservaACalificar !== null}
        reservaId={reservaACalificar}
        onCerrar={() => setReservaACalificar(null)}
        onCalificado={() => setRecargarLista(prev => prev + 1)}
      />
    </>
  );
}