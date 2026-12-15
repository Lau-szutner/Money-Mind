import Cookies from 'js-cookie';
import {
  Community,
  CommunityBasic,
  CommunityDiscoveryResponse,
  CommunityCreate,
  CommunityJoinResponse,
  CommunityJoinRequest,
  CommunityMembershipBasic,
  CommunityMembershipResponse,
  CommunityUpdate,
  UserCommunity,
} from '@/app/types/communities';

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

const getErrorMessage = async (
  response: Response,
  fallback: string,
): Promise<string> => {
  if (response.headers.get('content-type')?.includes('application/json')) {
    const data = await response.json();
    return data.error || data.message || fallback;
  }

  return `${fallback} (HTTP ${response.status})`;
};

export const discoverCommunities = async (filters: {
  search?: string;
  topic?: string;
  sort?: 'members' | 'posts' | 'active' | 'recent';
  limit?: number;
  offset?: number;
}): Promise<CommunityDiscoveryResponse> => {
  const token = Cookies.get('authToken');
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.topic) params.set('topic', filters.topic);
  params.set('sort', filters.sort ?? 'members');
  params.set('limit', String(filters.limit ?? 12));
  params.set('offset', String(filters.offset ?? 0));

  const response = await fetch(
    `${apiUrl}/communities/discover?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, 'No se pudieron explorar comunidades'),
    );
  }
  const data: CommunityDiscoveryResponse = await response.json();
  if (!Array.isArray(data.communities) || !Array.isArray(data.topics)) {
    throw new Error('El servidor devolvió datos de descubrimiento inválidos');
  }
  return data;
};

export const fetchCommunities = async (): Promise<CommunityBasic[]> => {
  const token = Cookies.get('authToken');

  const res = await fetch(`${apiUrl}/communities/byUser`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error('Error al cargar tus comunidades seguidas');
  }

  const data: CommunityMembershipResponse[] = await res.json();
  if (!Array.isArray(data)) {
    throw new Error('El servidor devolvió una lista de membresías inválida');
  }

  return data.map((item) => item.Community);
};

export const fetchCommunityMemberships =
  async (): Promise<CommunityMembershipBasic[]> => {
    const token = Cookies.get('authToken');
    const res = await fetch(`${apiUrl}/communities/memberships/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      throw new Error('Error al cargar tus membresías de comunidades');
    }

    const data: CommunityMembershipBasic[] = await res.json();
    if (!Array.isArray(data)) {
      throw new Error('El servidor devolvió una lista de membresías inválida');
    }

    return data;
  };

export const createCommunity = async (
  communityData: CommunityCreate,
): Promise<CommunityBasic> => {
  try {
    const token = Cookies.get('authToken');

    const res = await fetch(`${apiUrl}/communities`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(communityData),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Error al crear comunidad');
    }

    return data;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const updateCommunity = async (
  id: number,
  communityData: CommunityUpdate,
) => {
  try {
    const token = Cookies.get('authToken');

    const res = await fetch(`${apiUrl}/communities/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(communityData),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Error al actualizar comunidad');
    }

    return data;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const deleteCommunity = async (id: number) => {
  try {
    const token = Cookies.get('authToken');

    const res = await fetch(`${apiUrl}/communities/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Error al eliminar comunidad');
    }

    return { message: 'Comunidad eliminada' };
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const fetchCommunityMembers = async (
  id: number,
): Promise<UserCommunity[]> => {
  const token = Cookies.get('authToken');
  const res = await fetch(`${apiUrl}/communities/${id}/members`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(
      await getErrorMessage(res, 'Error al cargar los miembros'),
    );
  }

  const data: UserCommunity[] = await res.json();
  if (!Array.isArray(data)) {
    throw new Error('El servidor devolvió una lista de miembros inválida');
  }
  return data;
};

export const fetchCommunityJoinRequests = async (
  id: number,
): Promise<CommunityJoinRequest[]> => {
  const token = Cookies.get('authToken');
  const res = await fetch(`${apiUrl}/communities/${id}/requests`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(
      await getErrorMessage(res, 'Error al cargar las solicitudes'),
    );
  }

  const data: CommunityJoinRequest[] = await res.json();
  if (!Array.isArray(data)) {
    throw new Error('El servidor devolvió una lista de solicitudes inválida');
  }
  return data;
};

export const reviewCommunityJoinRequest = async (
  communityId: number,
  userId: number,
  action: 'approve' | 'reject',
): Promise<{ message: string; status: 'active' | 'rejected' }> => {
  const token = Cookies.get('authToken');
  const res = await fetch(
    `${apiUrl}/communities/${communityId}/requests/${userId}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action }),
    },
  );

  if (!res.ok) {
    throw new Error(
      await getErrorMessage(res, 'Error al revisar la solicitud'),
    );
  }

  return res.json();
};

export const transferCommunityOwnership = async (
  id: number,
  newOwnerId: number,
): Promise<{ message: string; owner_id: number }> => {
  const token = Cookies.get('authToken');
  const res = await fetch(`${apiUrl}/communities/${id}/owner`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ newOwnerId }),
  });

  if (!res.ok) {
    throw new Error(
      await getErrorMessage(res, 'Error al transferir la comunidad'),
    );
  }

  return res.json();
};

export const joinCommunity = async (id: number) => {
  try {
    const token = Cookies.get('authToken');

    const res = await fetch(`${apiUrl}/communities/${id}/join`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      throw new Error(
        await getErrorMessage(res, 'Error al unirse a la comunidad'),
      );
    }

    const data: CommunityJoinResponse = await res.json();
    return data;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const leaveCommunity = async (id: number) => {
  try {
    const token = Cookies.get('authToken');

    const res = await fetch(`${apiUrl}/communities/${id}/leave`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      throw new Error(
        await getErrorMessage(res, 'Error al salir de la comunidad'),
      );
    }

    return { message: 'Has salido de la comunidad' };
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const getCommunityBySlug = async (slug: string): Promise<Community> => {
  try {
    const token = Cookies.get('authToken');

    const res = await fetch(
      `${apiUrl}/communities/bySlug/${encodeURIComponent(slug)}`,
      {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      },
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(
        data.error || data.message || 'Error al obtener comunidad',
      );
    }

    return data as Community;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
