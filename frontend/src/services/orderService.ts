import apiClient from "./apiClient";

export enum OrderStatus {
  Pending = 0,
  Confirmed = 1,
  Shipping = 2,
  Completed = 3,
  Cancelled = 4,
}

export enum PaymentStatus {
  Unpaid = 0,
  Paid = 1,
  Refunded = 2,
}

export interface OrderItemDto {
  id: number;
  productId: number;
  productName: string;
  productSku?: string | null;
  productSlug?: string | null;
  thumbnailUrl?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderDto {
  id: number;
  orderCode: string;
  userId?: number | null;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  shippingAddress: string;
  note?: string | null;
  subTotal: number;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  items: OrderItemDto[];
}

export interface CreateOrderItemDto {
  productId: number;
  quantity: number;
}

export interface CreateOrderDto {
  userId?: number | null;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  shippingAddress: string;
  note?: string | null;
  shippingFee?: number;
  discountAmount?: number;
  paymentMethod?: string | null;
  items: CreateOrderItemDto[];
}

export interface UpdateOrderStatusDto {
  status: OrderStatus;
  paymentStatus?: PaymentStatus | null;
  note?: string | null;
}

export interface OrderQueryParams {
  keyword?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  userId?: number;
}

const ENDPOINT = "/orders";

export const orderService = {
  getAll: async (params?: OrderQueryParams): Promise<OrderDto[]> => {
    const res = await apiClient.get<OrderDto[]>(ENDPOINT, { params });
    return res.data;
  },

  getById: async (id: number): Promise<OrderDto> => {
    const res = await apiClient.get<OrderDto>(`${ENDPOINT}/${id}`);
    return res.data;
  },

  getByOrderCode: async (orderCode: string): Promise<OrderDto> => {
    const res = await apiClient.get<OrderDto>(
      `${ENDPOINT}/by-code/${orderCode}`,
    );
    return res.data;
  },

  create: async (payload: CreateOrderDto): Promise<OrderDto> => {
    const res = await apiClient.post<OrderDto>(ENDPOINT, payload);
    return res.data;
  },

  updateStatus: async (
    id: number,
    payload: UpdateOrderStatusDto,
  ): Promise<OrderDto> => {
    const res = await apiClient.put<OrderDto>(
      `${ENDPOINT}/${id}/status`,
      payload,
    );
    return res.data;
  },

  cancel: async (id: number): Promise<void> => {
    await apiClient.post(`${ENDPOINT}/${id}/cancel`);
  },
};
