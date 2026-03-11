import Link from 'next/link';
import Image from 'next/image';
import { Search, ArrowRight, Star, TrendingUp, Shield, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FeaturedProducts } from '@/components/sections/FeaturedProducts';
import { CategoriesGrid } from '@/components/sections/CategoriesGrid';
import { TopStores } from '@/components/sections/TopStores';
import { LatestPosts } from '@/components/sections/LatestPosts';

export default function HomePage() {
  return (
    <div className="bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 text-white py-20">
        <div className="container-marketplace text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Encontre tudo que você<br />
            <span className="text-accent-400">procura aqui</span>
          </h1>
          <p className="text-xl text-primary-100 mb-10 max-w-2xl mx-auto">
            O marketplace multi-loja com os melhores produtos e preços do Brasil.
            Mais de 100 lojas, milhares de produtos.
          </p>

          {/* Search bar */}
          <form action="/marketplace" method="GET" className="max-w-2xl mx-auto">
            <div className="flex gap-2 bg-white rounded-full p-1.5 shadow-xl">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  name="search"
                  type="search"
                  placeholder="Buscar produtos, lojas, categorias..."
                  className="w-full pl-12 pr-4 py-3 rounded-full text-gray-900 focus:outline-none text-base"
                />
              </div>
              <Button size="lg" className="rounded-full px-8">
                Buscar
              </Button>
            </div>
          </form>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-12 text-primary-100">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">100+</div>
              <div className="text-sm">Lojas</div>
            </div>
            <div className="w-px h-8 bg-primary-400" />
            <div className="text-center">
              <div className="text-2xl font-bold text-white">10k+</div>
              <div className="text-sm">Produtos</div>
            </div>
            <div className="w-px h-8 bg-primary-400" />
            <div className="text-center">
              <div className="text-2xl font-bold text-white">50k+</div>
              <div className="text-sm">Clientes</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section className="bg-white border-b border-gray-100">
        <div className="container-marketplace py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Truck, title: 'Entrega Rápida', desc: 'Envio para todo o Brasil' },
              { icon: Shield, title: 'Compra Segura', desc: 'Pagamento 100% protegido' },
              { icon: Star, title: 'Lojas Verificadas', desc: 'Vendedores aprovados' },
            ].map((f) => (
              <div key={f.title} className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <f.icon className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{f.title}</h3>
                  <p className="text-sm text-gray-500">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-marketplace py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Categorias</h2>
          <Link href="/marketplace" className="text-primary-600 hover:text-primary-700 flex items-center gap-1 text-sm font-medium">
            Ver todos <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <CategoriesGrid />
      </section>

      {/* Featured Products */}
      <section className="bg-gray-50 py-12">
        <div className="container-marketplace">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Produtos em Destaque</h2>
              <p className="text-gray-500 text-sm mt-1">Os produtos mais populares do marketplace</p>
            </div>
            <Link href="/marketplace?featured=true" className="text-primary-600 hover:text-primary-700 flex items-center gap-1 text-sm font-medium">
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <FeaturedProducts />
        </div>
      </section>

      {/* Top Stores */}
      <section className="container-marketplace py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Melhores Lojas</h2>
            <p className="text-gray-500 text-sm mt-1">Lojas com melhor avaliação</p>
          </div>
          <Link href="/stores" className="text-primary-600 hover:text-primary-700 flex items-center gap-1 text-sm font-medium">
            Ver todas <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <TopStores />
      </section>

      {/* Latest Posts */}
      <section className="bg-gray-50 py-12">
        <div className="container-marketplace">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Novidades das Lojas</h2>
              <p className="text-gray-500 text-sm mt-1">Promoções e posts recentes</p>
            </div>
            <Link href="/posts" className="text-primary-600 hover:text-primary-700 flex items-center gap-1 text-sm font-medium">
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <LatestPosts />
        </div>
      </section>

      {/* CTA - Sell on AchouAqui */}
      <section className="container-marketplace py-16">
        <div className="bg-gradient-to-r from-secondary-600 to-primary-600 rounded-3xl p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Venda no AchouAqui</h2>
          <p className="text-xl text-secondary-100 mb-8 max-w-xl mx-auto">
            Crie sua loja gratuitamente e comece a vender para milhares de clientes hoje mesmo.
          </p>
          <Link href="/register">
            <Button size="xl" variant="accent" className="rounded-full">
              Criar Minha Loja <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
