package com.sky.service.impl;

import com.sky.context.BaseContext;
import com.sky.dto.ShoppingCartDTO;
import com.sky.entity.Dish;
import com.sky.entity.Setmeal;
import com.sky.entity.ShoppingCart;
import com.sky.exception.ShoppingCartBusinessException;
import com.sky.mapper.DishMapper;
import com.sky.mapper.SetmealMapper;
import com.sky.mapper.ShoppingCartMapper;
import com.sky.service.ShoppingCartService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Slf4j
public class ShoppingCartServiceImpl implements ShoppingCartService {
    @Autowired
    private ShoppingCartMapper shoppingCartMapper;

    @Autowired
    private DishMapper dishMapper;
    @Autowired
    private SetmealMapper setmealMapper;
    /**
     * 添加购物车
     * @param shoppingCartDTO
     */
    public void addShoppingCart(ShoppingCartDTO shoppingCartDTO) {
        log.info("添加购物车：{}", shoppingCartDTO);
        
        // 获取当前用户 ID
        Long currentId = BaseContext.getCurrentId();
        log.info("当前用户 ID: {}", currentId);
        
        if (currentId == null) {
            log.error("用户未登录，无法添加购物车");
            throw new ShoppingCartBusinessException("用户未登录");
        }
        
        //判断商品是否已经在购物车
        ShoppingCart shoppingCart = new ShoppingCart();
        BeanUtils.copyProperties(shoppingCartDTO, shoppingCart);
        shoppingCart.setUserId(currentId);

        List<ShoppingCart> list = shoppingCartMapper.list(shoppingCart);
        log.info("查询结果：{} 条", list != null ? list.size() : 0);
        
        //若存在则数量加 1
        if(list != null && list.size() > 0){
            ShoppingCart cart = list.get(0);
            cart.setNumber(cart.getNumber() + 1);
            shoppingCartMapper.updateNumberById(cart);
            log.info("商品已存在，数量 +1，当前 ID: {}", cart.getId());
        }
        //若不存在则插入数据
        else{
            //判断添加的是菜品还是套餐
            Long dishId = shoppingCartDTO.getDishId();
            if(dishId != null){
                Dish dish = dishMapper.getById(dishId);
                shoppingCart.setName(dish.getName());
                shoppingCart.setImage(dish.getImage());
                shoppingCart.setAmount(dish.getPrice());
                log.info("添加菜品到购物车：{}", dish.getName());

            }else{
                Long setmealId = shoppingCartDTO.getSetmealId();
                Setmeal setMeal = setmealMapper.getById(setmealId);
                shoppingCart.setName(setMeal.getName());
                shoppingCart.setImage(setMeal.getImage());
                shoppingCart.setAmount(setMeal.getPrice());
                log.info("添加套餐到购物车：{}", setMeal.getName());

            } 
            shoppingCart.setNumber(1);
            shoppingCart.setCreateTime(LocalDateTime.now());
            shoppingCartMapper.insert(shoppingCart);
            log.info("新商品插入购物车，ID: {}", shoppingCart.getId());
        }
    }
    /**
     * 查看购物车
     * @return
     */
    public List<ShoppingCart> showShoppingCart() {
        //获取当前用户 id
        Long userId = BaseContext.getCurrentId();
        log.info("当前用户 ID: {}", userId);
        
        if (userId == null) {
            log.error("用户未登录，无法获取购物车数据");
            throw new ShoppingCartBusinessException("用户未登录");
        }
        
        ShoppingCart shoppingCart = ShoppingCart.builder()
                .userId(userId)
                .build();
        
        log.info("查询用户 {} 的购物车数据", userId);
        List<ShoppingCart> list = shoppingCartMapper.list(shoppingCart);
        log.info("购物车数据条数：{}", list != null ? list.size() : 0);
        
        return list;
    }

    /**
     * 清空购物车
     */
    public void cleanShoppingCart() {
        Long userId = BaseContext.getCurrentId();
        log.info("清空用户 {} 的购物车", userId);
        shoppingCartMapper.deleteByUserId(userId);
    }
}
