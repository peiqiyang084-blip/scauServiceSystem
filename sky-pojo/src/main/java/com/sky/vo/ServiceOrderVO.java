package com.sky.vo;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 服务订单 VO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceOrderVO implements Serializable {

    private Long id;

    //订单号
    private String orderNo;

    //服务分类 id
    private Long categoryId;

    //服务费用
    private BigDecimal serviceFee;

    //联系人姓名
    private String contactName;

    //联系电话
    private String phone;

    //宿舍地址
    private String dormitoryAddress;

    //取货地点
    private String pickupLocation;

    //备注信息
    private String remark;

    //服务图片
    private String image;

    //服务描述
    private String description;

    //订单状态 0=待接单 1=进行中 2=已完成 3=已取消
    private Integer status;

    //更新时间
    private LocalDateTime updateTime;

    //分类名称
    private String categoryName;

    //下单人姓名
    private String userName;

}
