import axios, { AxiosInstance } from 'axios';
import { Location, MenuCategory, MenuItem, Order, FrontPadOrder } from '../types';

// Базовый URL API (можно вынести в .env)
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.example.com';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Получить список точек
  async getLocations(): Promise<Location[]> {
    // Для MVP используем только mock данные
    // Когда будет готов бэкенд, раскомментируйте код ниже
    /*
    try {
      const response = await this.client.get<Location[]>('/locations');
      return response.data;
    } catch (error) {
      console.error('Error fetching locations:', error);
      return this.getMockLocations();
    }
    */
    return this.getMockLocations();
  }

  // Получить меню для точки
  async getMenu(locationId: string): Promise<{ categories: MenuCategory[]; items: MenuItem[] }> {
    // Для MVP используем только mock данные
    // Когда будет готов бэкенд, раскомментируйте код ниже
    /*
    try {
      const response = await this.client.get<{ categories: MenuCategory[]; items: MenuItem[] }>(
        `/locations/${locationId}/menu`
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching menu:', error);
      return this.getMockMenu(locationId);
    }
    */
    return this.getMockMenu(locationId);
  }

  // Создать заказ
  async createOrder(order: Order): Promise<Order> {
    // Для MVP используем только mock создание заказа
    // Когда будет готов бэкенд, раскомментируйте код ниже
    /*
    try {
      const response = await this.client.post<Order>('/orders', order);
      return response.data;
    } catch (error) {
      console.error('Error creating order:', error);
      return this.createMockOrder(order);
    }
    */
    return this.createMockOrder(order);
  }

  // Mock создание заказа с задержкой
  private async createMockOrder(order: Order): Promise<Order> {
    // Имитация задержки сети (500-800ms)
    const delay = 500 + Math.random() * 300;
    await new Promise(resolve => setTimeout(resolve, delay));

    // Генерируем mock orderId
    const mockOrderId = `ORDER-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    return {
      ...order,
      id: mockOrderId,
    };
  }

  // Mock данные для разработки
  private getMockLocations(): Location[] {
    return [
      {
        id: '1',
        name: 'GoodFish Центр',
        address: 'ул. Центральная, 10',
        phone: '+7 (999) 123-45-67',
        workingHours: '10:00 - 22:00',
        isActive: true,
      },
      {
        id: '2',
        name: 'GoodFish Север',
        address: 'пр. Северный, 25',
        phone: '+7 (999) 123-45-68',
        workingHours: '11:00 - 23:00',
        isActive: true,
      },
      {
        id: '3',
        name: 'GoodFish Запад',
        address: 'ул. Западная, 5',
        phone: '+7 (999) 123-45-69',
        workingHours: '10:00 - 22:00',
        isActive: true,
      },
      {
        id: '4',
        name: 'GoodFish Восток',
        address: 'ул. Восточная, 15',
        phone: '+7 (999) 123-45-70',
        workingHours: '10:00 - 23:00',
        isActive: true,
      },
      {
        id: '5',
        name: 'GoodFish Юг',
        address: 'пр. Южный, 8',
        phone: '+7 (999) 123-45-71',
        workingHours: '11:00 - 22:00',
        isActive: true,
      },
    ];
  }

  private getMockMenu(locationId: string): { categories: MenuCategory[]; items: MenuItem[] } {
    const categories: MenuCategory[] = [
      { id: '0', name: 'Промо', order: 0 },
      { id: '1', name: 'Сеты', order: 1 },
      { id: '2', name: 'Фирменные', order: 2 },
      { id: '3', name: 'Темпурные', order: 3 },
      { id: '4', name: 'Запеченные', order: 4 },
      { id: '5', name: 'Классические', order: 5 },
      { id: '6', name: 'Суши', order: 6 },
      { id: '7', name: 'Пицца', order: 7 },
      { id: '8', name: 'Напитки', order: 8 },
      { id: '9', name: 'Закуски', order: 9 },
      { id: '10', name: 'Десерты', order: 10 },
      { id: '11', name: 'Добавки', order: 11 },
    ];

    const items: MenuItem[] = [
      { id: '1', name: 'Филадельфия', description: 'Лосось, сыр, огурец', price: 450, categoryId: '5', isAvailable: true, weight: '250г', sticker: 'hit' },
      { id: '2', name: 'Калифорния', description: 'Краб, авокадо, огурец', price: 380, categoryId: '5', isAvailable: true, weight: '230г', sticker: 'hit' },
      { id: '3', name: 'Суши с лососем', description: 'Свежий лосось', price: 120, categoryId: '6', isAvailable: true, weight: '40г' },
      { id: '4', name: 'Сет "Семейный"', description: 'Роллы, суши, сашими', price: 1200, categoryId: '1', isAvailable: true, weight: '800г', sticker: 'hit' },
      { id: '5', name: 'Кока-Кола', price: 80, categoryId: '8', isAvailable: true, weight: '0.5л' },
      { id: '6', name: 'Дракон', description: 'Угорь, огурец, авокадо', price: 520, categoryId: '5', isAvailable: true, weight: '280г' },
      { id: '7', name: 'Унаги', description: 'Копчёный угорь, огурец', price: 480, categoryId: '4', isAvailable: true, weight: '260г' },
      { id: '8', name: 'Теплый креветка', description: 'Тигровая креветка, сыр', price: 490, categoryId: '3', isAvailable: true, weight: '270г' },
      { id: '9', name: 'Огненный тунец', description: 'Тунец, острый соус', price: 460, categoryId: '2', isAvailable: true, weight: '240г' },
      { id: '10', name: 'Бонито', description: 'Лосось, стружка тунца', price: 440, categoryId: '2', isAvailable: true, weight: '250г' },
      { id: '11', name: 'Суши с тунцом', description: 'Тунец, рис', price: 130, categoryId: '6', isAvailable: true, weight: '45г' },
      { id: '12', name: 'Суши с угрем', description: 'Угорь, унаги соус', price: 150, categoryId: '6', isAvailable: true, weight: '50г' },
      { id: '13', name: 'Нигири с креветкой', description: 'Тигровая креветка', price: 140, categoryId: '6', isAvailable: true, weight: '45г' },
      { id: '14', name: 'Сет "Большой"', description: '30 шт. роллы и суши', price: 1590, categoryId: '1', isAvailable: true, weight: '1 кг' },
      { id: '15', name: 'Сет "Друзья"', description: 'Роллы, суши, сашими, 40 шт.', price: 2190, categoryId: '1', isAvailable: true, weight: '1.2 кг' },
      { id: '16', name: 'Сет "Праздничный"', description: 'Премиум ассорти 50 шт.', price: 3290, categoryId: '1', isAvailable: true, weight: '1.5 кг' },
      { id: '17', name: 'Сет "Мини"', description: '12 шт. для одного', price: 590, categoryId: '1', isAvailable: true, weight: '320г' },
      { id: '18', name: 'Сет "Стандарт"', description: '20 шт. роллы и суши', price: 990, categoryId: '1', isAvailable: true, weight: '600г' },
      { id: '19', name: 'Спрайт', price: 70, categoryId: '8', isAvailable: true, weight: '0.5л' },
      { id: '20', name: 'Фанта', price: 70, categoryId: '8', isAvailable: true, weight: '0.5л' },
      { id: '21', name: 'Вода негазированная', price: 50, categoryId: '8', isAvailable: true, weight: '0.5л' },
      { id: '22', name: 'Сок апельсиновый', price: 90, categoryId: '8', isAvailable: true, weight: '0.33л' },
      { id: '23', name: 'Чай зелёный', price: 80, categoryId: '8', isAvailable: true, weight: '0.4л' },
      { id: '24', name: 'Кофе', price: 120, categoryId: '8', isAvailable: true, weight: '0.3л' },
      { id: '25', name: 'Комбо "Два ролла"', description: 'Филадельфия + Дракон', price: 899, categoryId: '2', isAvailable: true, weight: '530г', sticker: 'deal' },
      { id: '26', name: 'Ролл "Фирменный"', description: 'Лосось, тунец, огурец, икра', price: 599, categoryId: '2', isAvailable: true, weight: '300г' },
      { id: '27', name: 'Темпура ролл', description: 'Креветка в кляре, огурец, авокадо', price: 520, categoryId: '3', isAvailable: true, weight: '280г' },
      { id: '28', name: 'Соус соевый', price: 30, categoryId: '11', isAvailable: true, weight: '25мл' },
      { id: '29', name: 'Соус терияки', price: 40, categoryId: '11', isAvailable: true, weight: '30мл' },
      { id: '30', name: 'Имбирь маринованный', price: 35, categoryId: '11', isAvailable: true, weight: '30г' },
      { id: '31', name: 'Васаби', price: 35, categoryId: '11', isAvailable: true, weight: '20г' },
      { id: '32', name: 'Эдамаме', description: 'Солёные бобы', price: 180, categoryId: '9', isAvailable: true, weight: '200г' },
      { id: '33', name: 'Сашими сет', description: 'Лосось, тунец, угорь', price: 490, categoryId: '9', isAvailable: true, weight: '180г' },
      { id: '34', name: 'Пепперони', description: 'Острая салями, моцарелла, томатный соус', price: 549, categoryId: '7', isAvailable: true, weight: '450г', sticker: 'new' },
      { id: '35', name: 'Маргарита', description: 'Томаты, моцарелла, базилик', price: 429, categoryId: '7', isAvailable: true, weight: '400г' },
      { id: '36', name: 'Четыре сыра', description: 'Моцарелла, дор блю, пармезан, горгонзола', price: 599, categoryId: '7', isAvailable: true, weight: '420г', sticker: 'new' },
      { id: '37', name: 'Гавайская', description: 'Курица, ананас, моцарелла', price: 499, categoryId: '7', isAvailable: true, weight: '430г' },
      { id: '38', name: 'Мясная', description: 'Бекон, ветчина, пепперони, моцарелла', price: 649, categoryId: '7', isAvailable: true, weight: '480г' },
      { id: '39', name: 'Пицца с морепродуктами', description: 'Креветки, кальмары, мидии, моцарелла', price: 699, categoryId: '7', isAvailable: true, weight: '460г' },
      { id: '40', name: 'Запеченный лосось', description: 'Лосось, сыр, соус унаги', price: 510, categoryId: '4', isAvailable: true, weight: '270г' },
      { id: '41', name: 'Креветка темпура', description: 'Тигровая креветка в темпуре', price: 480, categoryId: '3', isAvailable: true, weight: '250г' },
      { id: '42', name: 'Чизкейк', description: 'Классический нью-йорк', price: 220, categoryId: '10', isAvailable: true, weight: '120г' },
      { id: '43', name: 'Мороженое моти', description: '4 шт. с разными вкусами', price: 180, categoryId: '10', isAvailable: true, weight: '100г' },
    ];

    return { categories, items };
  }
}

export const apiService = new ApiService();
