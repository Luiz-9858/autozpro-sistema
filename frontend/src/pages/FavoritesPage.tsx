import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import FavoriteButton from '../components/FavoriteButton';

interface FavoriteProduct {
  id: string;
  productId: string;
  product: {
    id: string;
    name: string;
    price: number;
    salePrice: number | null;
    imageUrl: string | null;
    category: {
      id: string;
      name: string;
    };
    stock: number;
  };
  createdAt: string;
}

export default function FavoritesPage() {
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const [favorites, setFavorites] = useState<FavoriteProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  // Verificar autenticação
  useEffect(() => {
    if (!user) {
      toast.error('Faça login para ver seus favoritos!');
      navigate('/login');
    }
  }, [user, navigate]);

  // Buscar favoritos
  const fetchFavorites = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/favorites`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (data.success) {
        setFavorites(data.data);
      } else {
        toast.error('Erro ao carregar favoritos');
      }
    } catch (error) {
      console.error('Erro ao buscar favoritos:', error);
      toast.error('Erro ao carregar favoritos');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const handleImageError = (productId: string) => {
    setImageErrors((prev) => new Set(prev).add(productId));
  };

  // Loading
  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 py-8'>
        <div className='max-w-7xl mx-auto px-4'>
          <div className='animate-pulse'>
            <div className='h-8 bg-gray-200 rounded w-1/3 mb-8'></div>
            <div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4'>
              {[...Array(10)].map((_, i) => (
                <div key={i} className='bg-white rounded-lg p-4'>
                  <div className='bg-gray-200 h-40 rounded mb-3'></div>
                  <div className='bg-gray-200 h-4 rounded w-3/4 mb-2'></div>
                  <div className='bg-gray-200 h-4 rounded w-1/2'></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Sem favoritos
  if (favorites.length === 0) {
    return (
      <div className='min-h-screen bg-gray-50 py-12'>
        <div className='max-w-7xl mx-auto px-4 text-center'>
          <i className='fas fa-heart text-6xl text-gray-300 mb-4'></i>
          <h1 className='text-3xl font-bold text-gray-900 mb-2'>
            Nenhum favorito ainda
          </h1>
          <p className='text-gray-600 mb-6'>
            Explore nossos produtos e salve seus favoritos para comprar depois!
          </p>
          <Link
            to='/products'
            className='inline-block bg-primary text-white px-8 py-3 rounded-lg hover:bg-red-700 transition text-lg font-semibold'
          >
            <i className='fas fa-shopping-cart mr-2'></i>
            Explorar Produtos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50 py-8'>
      <div className='max-w-7xl mx-auto px-4'>
        {/* Header */}
        <div className='mb-8'>
          <div className='flex items-center gap-3 mb-2'>
            <i className='fas fa-heart text-3xl text-primary'></i>
            <h1 className='text-3xl font-bold text-gray-900'>Meus Favoritos</h1>
          </div>
          <p className='text-gray-600'>
            Você tem {favorites.length}{' '}
            {favorites.length === 1 ? 'produto favorito' : 'produtos favoritos'}
          </p>
        </div>

        {/* Grid de Favoritos */}
        <div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4'>
          {favorites.map((fav) => (
            <div
              key={fav.id}
              className='group relative bg-white rounded-lg shadow hover:shadow-lg transition-all duration-300 overflow-hidden'
            >
              {/* Coração: canto superior direito, sobre o card */}
              <div className='absolute top-2 right-2 z-20  p-1'>
                <FavoriteButton
                  productId={fav.product.id}
                  size='md'
                  variant='icon'
                  initialFavorited={true}
                />
              </div>

              {/* Imagem */}
              <Link
                to={`/products/${fav.product.id}`}
                className='relative bg-gray-100 overflow-hidden h-40 md:h-48 block'
              >
                <img
                  src={
                    imageErrors.has(fav.product.id) || !fav.product.imageUrl
                      ? 'https://placehold.co/200x200/F3F4F6/9CA3AF?text=Sem+Imagem'
                      : fav.product.imageUrl
                  }
                  alt={fav.product.name}
                  onError={() => handleImageError(fav.product.id)}
                  className='w-full h-full object-cover group-hover:scale-110 transition-transform duration-500'
                />

                {fav.product.stock === 0 && (
                  <div className='absolute inset-0 bg-black/40 flex items-center justify-center'>
                    <span className='bg-gray-900 text-white px-2 py-1 rounded text-xs font-bold'>
                      ESGOTADO
                    </span>
                  </div>
                )}
              </Link>

              {/* Informações */}
              <Link
                to={`/products/${fav.product.id}`}
                className='block p-3 md:p-4'
              >
                <p className='text-xs text-gray-500 uppercase tracking-wide mb-1'>
                  {fav.product.category.name}
                </p>

                <h3 className='text-sm font-semibold text-gray-900 line-clamp-2 mb-3 hover:text-primary transition-colors'>
                  {fav.product.name}
                </h3>

                <div className='mb-3'>
                  {fav.product.salePrice ? (
                    <>
                      <p className='text-xs text-gray-500 line-through'>
                        R$ {fav.product.price.toFixed(2)}
                      </p>
                      <p className='text-lg font-bold text-primary'>
                        R$ {fav.product.salePrice.toFixed(2)}
                      </p>
                    </>
                  ) : (
                    <p className='text-lg font-bold text-gray-900'>
                      R$ {fav.product.price.toFixed(2)}
                    </p>
                  )}
                </div>

                <div className='w-full bg-primary text-white py-2 rounded text-sm font-medium text-center'>
                  <i className='fas fa-shopping-cart mr-1'></i>
                  Comprar
                </div>
              </Link>

              {/* Data */}
              <div className='px-3 md:px-4 pb-3 md:pb-4 border-t pt-3'>
                <p className='text-xs text-gray-500'>
                  Favoritado em{' '}
                  {new Date(fav.createdAt).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className='mt-12 text-center'>
          <Link
            to='/products'
            className='text-primary hover:text-red-700 font-semibold transition-colors flex items-center justify-center gap-2'
          >
            <i className='fas fa-arrow-left'></i>
            Continuar Comprando
          </Link>
        </div>
      </div>
    </div>
  );
}
