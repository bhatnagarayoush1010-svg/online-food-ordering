package com.foodordering.controller;

import com.foodordering.model.FoodOrder;
import com.foodordering.repository.FoodOrderRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final FoodOrderRepository orderRepo;

    public OrderController(FoodOrderRepository orderRepo) {
        this.orderRepo = orderRepo;
    }

    @GetMapping
    public List<FoodOrder> getOrders() {
        return orderRepo.findAll();
    }

    @PostMapping
    public ResponseEntity<FoodOrder> placeOrder(@RequestBody FoodOrder order) {
        if (order.getQuantity() <= 0) {
            order.setQuantity(1);
        }
        order.setStatus("PLACED");
        FoodOrder saved = orderRepo.save(order);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }
}
