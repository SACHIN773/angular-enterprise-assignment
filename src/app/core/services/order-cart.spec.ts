import { TestBed } from '@angular/core/testing';
import { OrderCartService } from './order-cart';

describe('OrderCartService Boilerplate Verification', () => {
  let service: OrderCartService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OrderCartService]
    });
    service = TestBed.inject(OrderCartService);
  });

  it('should be created successfully', () => {
    expect(service).toBeTruthy();
  });
});