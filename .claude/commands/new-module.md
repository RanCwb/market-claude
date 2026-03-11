# /new-module — Criar novo módulo NestJS

Scaffolda um módulo completo no backend seguindo o padrão do projeto.

O usuário deve informar o nome do módulo (ex: `coupons`, `wishlist`). Se não informou, pergunte.

## Estrutura a criar

Em `apps/backend/src/<nome>/`:

```
<nome>/
  dto/
    create-<nome>.dto.ts
    update-<nome>.dto.ts
  <nome>.controller.ts
  <nome>.service.ts
  <nome>.module.ts
```

## Padrões obrigatórios

### `<nome>.module.ts`
```typescript
import { Module } from '@nestjs/common';
import { <Nome>Controller } from './<nome>.controller';
import { <Nome>Service } from './<nome>.service';

@Module({
  controllers: [<Nome>Controller],
  providers: [<Nome>Service],
  exports: [<Nome>Service],
})
export class <Nome>Module {}
```

### `<nome>.service.ts`
- Injeta `PrismaService` no construtor
- Métodos: `findAll()`, `findOne(id)`, `create(dto)`, `update(id, dto)`, `remove(id)`
- Usa paginação: recebe `page` e `limit`, retorna `{ data, total, page, limit }`

### `<nome>.controller.ts`
- Prefixo de rota: `@Controller('api/<nome>s')`
- CRUD completo com decorators `@Get`, `@Post`, `@Patch`, `@Delete`
- Rotas protegidas com `@UseGuards(JwtAuthGuard)` onde necessário
- Swagger com `@ApiTags`, `@ApiBearerAuth`, `@ApiOperation`

### DTOs
- `CreateDto` com campos obrigatórios e `@IsString()`, `@IsNumber()` etc.
- `UpdateDto` extende `PartialType(CreateDto)`

## Após criar os arquivos
Registre o módulo no `AppModule` (`apps/backend/src/app.module.ts`):
- Importe `<Nome>Module` e adicione ao array `imports`

Informe ao usuário que o módulo foi criado e que ele já está registrado no AppModule.
