import { useEffect, useState } from 'react';
import Rating from '@mui/material/Rating';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { obtenerPromedioBarbero, obtenerOpinionesBarbero, type Opinion } from '../../api/calificacion/calificacionApi';

export default function OpinionesBarbero({ idBarbero }: { idBarbero: number }) {
  const [promedio, setPromedio] = useState<number>(0);
  const [opiniones, setOpiniones] = useState<Opinion[]>([]);
  const [error, setError] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);

  useEffect(() => {
    // Traemos el promedio y las opiniones al mismo tiempo
    Promise.all([
      obtenerPromedioBarbero(idBarbero),
      obtenerOpinionesBarbero(idBarbero)
    ]).then(([prom, ops]) => {
      setPromedio(prom);
      setOpiniones(ops);
      setError('');
    }).catch(() => setError('No se pudieron cargar las opiniones.')); 
  }, [idBarbero]);

  if (error) return <Typography variant="caption" color="warning.main">{error}</Typography>;
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Rating value={promedio} precision={0.1} readOnly size="small" />
        <Typography variant="body2" color="text.secondary">
          {promedio > 0 ? `${promedio.toFixed(1)} (${opiniones.length})` : 'Nuevo'}
        </Typography>
        
        {opiniones.length > 0 && (
          // 👇 CAMBIADO: Ahora es un Typography (parece enlace) en lugar de un Button 👇
          <Typography 
            variant="caption" 
            color="primary" 
            sx={{ cursor: 'pointer', textDecoration: 'underline', ml: 1 }} 
            onClick={(e) => { e.stopPropagation(); setModalAbierto(true); }}
          >
            Ver opiniones
          </Typography>
        )}
      </div>

      {/* Modal de opiniones */}
      <Dialog open={modalAbierto} onClose={() => setModalAbierto(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Opiniones del barbero</DialogTitle>
        <DialogContent dividers>
          {opiniones.length === 0 ? (
            <Typography>Este barbero aún no tiene opiniones.</Typography>
          ) : (
            opiniones.map((op) => (
              <div key={op.idCalificacion} style={{ borderBottom: '1px solid #444', padding: '12px 0' }}>
                <Rating value={op.estrellas} readOnly size="small" />
                <Typography variant="body1" sx={{ fontStyle: 'italic', mt: 1 }}>
                  "{op.comentario || 'Sin comentario'}"
                </Typography>
              </div>
            ))
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalAbierto(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}