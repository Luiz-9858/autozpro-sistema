import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';

interface FavoriteButtonProps {
  productId: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  variant?: 'icon' | 'button';
  initialFavorited?: boolean;
}

const iconSize = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

export default function FavoriteButton({
  productId,
  size = 'md',
  showText = false,
  variant = 'icon',
  initialFavorited = false,
}: FavoriteButtonProps) {
  const { user, token } = useAuthStore();
  const [isFavorited, setIsFavorited] = useState(initialFavorited);
  const [loading, setLoading] = useState(false);

  // Verifica no servidor só quando não sabemos o estado inicial
  useEffect(() => {
    if (initialFavorited || !user || !token) return;

    let active = true;

    fetch(`${import.meta.env.VITE_API_URL}/api/favorites/check/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (active && data.success) setIsFavorited(data.isFavorited);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [productId, user, token, initialFavorited]);

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (loading) return;

    if (!user || !token) {
      toast.error('Faça login para favoritar!');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        isFavorited
          ? `${import.meta.env.VITE_API_URL}/api/favorites/${productId}`
          : `${import.meta.env.VITE_API_URL}/api/favorites`,
        {
          method: isFavorited ? 'DELETE' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: isFavorited ? undefined : JSON.stringify({ productId }),
        },
      );

      const data = await response.json();

      if (!data.success) {
        // 409 = já estava nos favoritos, então o estado correto é "favoritado"
        if (response.status === 409) setIsFavorited(true);
        toast.error(data.message || 'Erro ao atualizar favorito');
        return;
      }

      setIsFavorited(!isFavorited);
      toast.success(
        isFavorited ? 'Removido dos favoritos' : 'Adicionado aos favoritos',
      );
    } catch {
      toast.error('Erro ao atualizar favorito');
    } finally {
      setLoading(false);
    }
  };

  const label = isFavorited
    ? 'Remover dos favoritos'
    : 'Adicionar aos favoritos';

  // Variante com texto (usada no ProductDetail)
  if (variant === 'button') {
    return (
      <button
        type='button'
        onClick={handleClick}
        disabled={loading}
        aria-label={label}
        className={`flex items-center gap-2 rounded-lg px-4 py-2 border-2 transition-all ${
          isFavorited
            ? 'bg-red-50 border-red-500 text-red-600'
            : 'bg-gray-100 border-gray-300 text-gray-600 hover:border-red-300'
        } ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
      >
        <i className={`fas fa-heart ${isFavorited ? 'text-red-600' : ''}`} />
        {showText && <span>{isFavorited ? 'Favoritado' : 'Favoritar'}</span>}
      </button>
    );
  }

  // Variante ícone (cards): círculo branco sobre a foto
  return (
    <button
      type='button'
      onClick={handleClick}
      disabled={loading}
      aria-label={label}
      title={label}
      className={`flex items-center justify-center w-9 h-9 rounded-full bg-white/95 shadow-md transition-all hover:scale-110 active:scale-95 ${
        loading ? 'opacity-60 cursor-not-allowed' : ''
      }`}
    >
      <i
        className={`fas fa-heart ${iconSize[size]} ${
          isFavorited ? 'text-red-500' : 'text-gray-400 hover:text-red-400'
        }`}
      />
    </button>
  );
}
