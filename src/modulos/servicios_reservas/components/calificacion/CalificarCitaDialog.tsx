import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Rating from '@mui/material/Rating';
import Alert from '@mui/material/Alert';
import { registrarCalificacion } from '../../api/calificacion/calificacionApi';

interface Props {
  abierto: boolean;
  reservaId: number | null;
  onCerrar: () => void;
  onCalificado: () => void; // Para recargar la lista después de calificar
}

export default function CalificarCitaDialog({ abierto, reservaId, onCerrar, onCalificado }: Props) {
  const [estrellas, setEstrellas] = useState<number | null>(5);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const handleGuardar = async () => {
    if (!reservaId) return;
    if (!estrellas) return setError('Por favor, selecciona una calificación');
    
    setEnviando(true);
    setError('');
    try {
      await registrarCalificacion(reservaId, estrellas, comentario);
      setComentario('');
      onCalificado(); // Avisa al componente padre que recargue
      onCerrar();
     } catch (err: unknown) {
    // Validamos que el error sea un objeto con la estructura de respuesta de Axios
    let mensaje = 'Error al enviar la calificación';
    
    if (typeof err === 'object' && err !== null && 'response' in err) {
      const errorResponse = (err as { response?: { data?: { mensaje?: string; message?: string } } }).response;
      mensaje = errorResponse?.data?.message || errorResponse?.data?.mensaje || mensaje;
    } else if (err instanceof Error) {
      mensaje = err.message;
    }
    
    setError(mensaje);
  }
  };

  return (
    <Dialog open={abierto} onClose={onCerrar} maxWidth="sm" fullWidth>
      <DialogTitle>Calificar Servicio</DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        <div style={{ textAlign: 'center', margin: '20px 0' }}>
          <Rating
            name="estrellas"
            value={estrellas}
            onChange={(_, value) => setEstrellas(value)}
            size="large"
          />
        </div>
        
        <TextField
          label="¿Qué tal estuvo el servicio? (opcional)"
          multiline
          rows={3}
          fullWidth
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onCerrar} disabled={enviando}>Cancelar</Button>
        <Button onClick={handleGuardar} variant="contained" color="primary" disabled={enviando}>
          {enviando ? 'Enviando...' : 'Enviar Calificación'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}