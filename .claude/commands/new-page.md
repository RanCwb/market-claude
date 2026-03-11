# /new-page — Criar nova página Next.js

Scaffolda uma nova página no frontend seguindo o padrão do projeto.

O usuário deve informar a rota desejada (ex: `/wishlist`, `/store/[slug]/about`). Se não informou, pergunte.

## Estrutura a criar

Em `apps/frontend/src/app/<rota>/`:
- `page.tsx` — Server Component ou Client Component conforme necessidade
- `components/` — subcomponentes específicos da página (se houver lógica complexa)

## Padrões obrigatórios

### Server Component (padrão, sem interatividade)
```tsx
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: '<Título> | AchouAqui',
};

export default function <Nome>Page() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* conteúdo */}
    </div>
  );
}
```

### Client Component (quando há estado, hooks, eventos)
```tsx
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

export default function <Nome>Page() {
  // ...
}
```

## Regras
- TailwindCSS para estilização — sem CSS modules
- React Query para fetch de dados em Client Components
- Zustand para estado global compartilhado
- Usar o `apiClient` existente para chamadas à API (verificar onde está definido no projeto)
- Páginas protegidas devem verificar autenticação via store Zustand

Após criar, informe a rota acessível em http://localhost:3000/<rota>.
