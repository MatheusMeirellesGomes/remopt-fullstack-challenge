import { Card, CardContent, Grid, Skeleton } from '@mui/material';

/** "Esqueleto" mostrado enquanto os produtos carregam. */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <Grid container spacing={3} aria-busy="true" aria-label="Carregando produtos">
      {Array.from({ length: count }, (_, index) => (
        <Grid key={index} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <Card>
            <Skeleton variant="rectangular" height={150} />
            <CardContent>
              <Skeleton width="80%" height={28} />
              <Skeleton width="100%" />
              <Skeleton width="60%" />
              <Skeleton width="40%" height={36} sx={{ mt: 2 }} />
              <Skeleton variant="rounded" height={36} sx={{ mt: 1, borderRadius: 999 }} />
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
