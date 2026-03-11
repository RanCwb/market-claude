import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="container-marketplace py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="font-bold text-xl text-white">
                Achou<span className="text-primary-400">Aqui</span>
              </span>
            </div>
            <p className="text-sm text-gray-400">
              O melhor marketplace multi-loja do Brasil. Encontre produtos incríveis de diversas lojas.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Marketplace</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/marketplace" className="hover:text-white transition-colors">Todos os Produtos</Link></li>
              <li><Link href="/marketplace?featured=true" className="hover:text-white transition-colors">Em Destaque</Link></li>
              <li><Link href="/stores" className="hover:text-white transition-colors">Lojas</Link></li>
              <li><Link href="/posts" className="hover:text-white transition-colors">Posts das Lojas</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Para Lojistas</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/register" className="hover:text-white transition-colors">Criar Conta</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
              <li><Link href="/dashboard/products" className="hover:text-white transition-colors">Meus Produtos</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Suporte</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="mailto:suporte@achouaqui.com" className="hover:text-white transition-colors">suporte@achouaqui.com</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} AchouAqui. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
