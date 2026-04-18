package com.sky.controller.admin;

import com.sky.result.Result;
import com.sky.vo.ShopVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.web.bind.annotation.*;

@RequestMapping("/admin/shop")
@Api(tags = "店铺相关接口")
@Slf4j
@RestController("adminShopController")
public class ShopController {

    public static final String KEY = "SHOP_STATUS";
    public static final String BUSINESS_HOURS_KEY = "SHOP_BUSINESS_HOURS";

    @Autowired
    private RedisTemplate redisTemplate;

    @Value("${sky.shop.name}")
    private String shopName;

    @Value("${sky.shop.address}")
    private String shopAddress;

    @Value("${sky.shop.business-hours}")
    private String defaultBusinessHours;

    /**
     * 获取店铺信息
     * @return
     */
    @GetMapping
    @ApiOperation("获取店铺信息")
    public Result<ShopVO> getShopInfo() {
        Integer status = (Integer) redisTemplate.opsForValue().get(KEY);
        String businessHours = (String) redisTemplate.opsForValue().get(BUSINESS_HOURS_KEY);

        if (businessHours == null || businessHours.isEmpty()) {
            businessHours = defaultBusinessHours;
        }

        log.info("管理端获取店铺信息:{}, 店铺名称:{}, 店铺地址:{}, 营业时间:{}",
                status == 1 ? "营业中" : "打烊中", shopName, shopAddress, businessHours);
        ShopVO shopVO = ShopVO.builder()
                .name(shopName)
                .address(shopAddress)
                .businessHours(businessHours)
                .status(status)
                .build();
        return Result.success(shopVO);
    }

    /**
     * 设置店铺状态
     * @param status
     * @return
     */
    @PutMapping("/{status}")
    @ApiOperation("设置店铺营业状态")
    public Result<String> setstatus(@PathVariable Integer status) {
        log.info("设置店铺营业状态:{}",status == 1 ? "营业中" : "打烊中");
        redisTemplate.opsForValue().set(KEY,status);
        return Result.success("店铺状态正常");
    }

    /**
     * 获取店铺状态
     * @return
     */
    @GetMapping("/status")
    @ApiOperation("获取店铺营业状态")
    public Result<Integer> getStatus() {
        Integer status = (Integer) redisTemplate.opsForValue().get(KEY);
        log.info("管理端获取店铺营业状态:{}",status == 1 ? "营业中" : "打烊中");
        return Result.success(status);
    }

    /**
     * 设置店铺营业时间
     * @param businessHours
     * @return
     */
    @PutMapping("/businessHours")
    @ApiOperation("设置店铺营业时间")
    public Result<String> setBusinessHours(@RequestParam String businessHours) {
        log.info("设置店铺营业时间:{}", businessHours);
        redisTemplate.opsForValue().set(BUSINESS_HOURS_KEY, businessHours);
        return Result.success("营业时间设置成功");
    }

}
