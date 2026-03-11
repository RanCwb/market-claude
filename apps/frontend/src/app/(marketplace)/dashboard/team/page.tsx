'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { UserPlus, Trash2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function TeamPage() {
  const queryClient = useQueryClient();

  const { data: store } = useQuery({
    queryKey: ['my-store'],
    queryFn: () => api.get('/stores/dashboard/my').then((r) => r.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['store-team', store?.id],
    queryFn: () => api.get(`/stores/${store?.id}/team`).then((r) => r.data),
    enabled: !!store?.id,
  });

  const { mutate: removeMember } = useMutation({
    mutationFn: (userId: string) =>
      api.delete(`/stores/${store?.id}/team/${userId}`).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['store-team'] });
      toast.success('Membro removido!');
    },
    onError: () => toast.error('Erro ao remover membro'),
  });

  const ROLE_LABELS: Record<string, string> = {
    STORE_OWNER: 'Proprietário',
    STORE_STAFF: 'Funcionário',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Equipe</h1>
        <Button size="sm" onClick={() => toast('Em breve: convidar membro')}>
          <UserPlus className="h-4 w-4 mr-2" /> Convidar Membro
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-2">
          {(Array.isArray(data) ? data : data?.data ?? []).map((member: any) => (
            <Card key={member.id}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-700 font-semibold">{member.name?.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{member.name}</p>
                  <p className="text-sm text-gray-500">{member.email} · Desde {formatDate(member.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={member.role === 'STORE_OWNER' ? 'secondary' : 'outline'}>
                    {ROLE_LABELS[member.role] ?? member.role}
                  </Badge>
                  {member.role !== 'STORE_OWNER' && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        if (confirm('Remover este membro da equipe?')) {
                          removeMember(member.id);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {!(Array.isArray(data) ? data : data?.data ?? []).length && (
            <div className="text-center py-12 text-gray-400">
              Nenhum membro na equipe ainda.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
