// Mock Shopify API for local development and demo purposes

interface ShopifyOrder {
  id: string;
  email: string;
  total_price: string;
  created_at: string;
  line_items: Array<{
    id: string;
    title: string;
    quantity: number;
    price: string;
  }>;
}

interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  price: string;
  image_url: string;
}

class MockShopifyAPI {
  private baseUrl = 'https://mock-shop.myshopify.com';
  private apiVersion = '2024-01';

  // Mock data for demo
  private mockOrders: ShopifyOrder[] = [
    {
      id: '1001',
      email: 'customer1@example.com',
      total_price: '89.99',
      created_at: new Date(Date.now() - 86400000).toISOString(),
      line_items: [
        { id: '1', title: 'Mosquito Repellent', quantity: 2, price: '39.99' }
      ]
    },
    {
      id: '1002',
      email: 'customer2@example.com',
      total_price: '65.50',
      created_at: new Date(Date.now() - 172800000).toISOString(),
      line_items: [
        { id: '2', title: 'Flea & Tick', quantity: 1, price: '65.50' }
      ]
    }
  ];

  private mockProducts: ShopifyProduct[] = [
    {
      id: 'prod_1',
      title: 'Mosquito Repellent',
      handle: 'mosquito-repellent',
      price: '39.99',
      image_url: 'https://via.placeholder.com/300?text=Mosquito+Repellent'
    },
    {
      id: 'prod_2',
      title: 'Flea & Tick Spray',
      handle: 'flea-tick-spray',
      price: '65.50',
      image_url: 'https://via.placeholder.com/300?text=Flea+Tick'
    },
    {
      id: 'prod_3',
      title: 'Garden Insect Spray',
      handle: 'garden-spray',
      price: '29.99',
      image_url: 'https://via.placeholder.com/300?text=Garden+Spray'
    }
  ];

  /**
   * Fetch all orders from the shop
   */
  async getOrders(): Promise<ShopifyOrder[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(this.mockOrders);
      }, 500); // Simulate network delay
    });
  }

  /**
   * Fetch a specific order by ID
   */
  async getOrder(orderId: string): Promise<ShopifyOrder | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const order = this.mockOrders.find(o => o.id === orderId);
        resolve(order || null);
      }, 300);
    });
  }

  /**
   * Fetch all products
   */
  async getProducts(): Promise<ShopifyProduct[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(this.mockProducts);
      }, 500);
    });
  }

  /**
   * Fetch a specific product by ID
   */
  async getProduct(productId: string): Promise<ShopifyProduct | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const product = this.mockProducts.find(p => p.id === productId);
        resolve(product || null);
      }, 300);
    });
  }

  /**
   * Create a mock order (for testing webhook integration)
   */
  async createOrder(email: string, items: ShopifyOrder['line_items']): Promise<ShopifyOrder> {
    const newOrder: ShopifyOrder = {
      id: String(Math.floor(Math.random() * 10000) + 2000),
      email,
      total_price: items
        .reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0)
        .toFixed(2),
      created_at: new Date().toISOString(),
      line_items: items
    };

    this.mockOrders.push(newOrder);
    return newOrder;
  }
}

// Export singleton instance
export const shopifyAPI = new MockShopifyAPI();