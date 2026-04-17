package com.sky.dto;

import lombok.Data;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

/**
 * 服务订单 DTO
 */
@Data
public class ServiceOrderDTO implements Serializable {

    private Long id;

    //订单号（外卖代取必填）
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

    //分页参数
    private Integer page;
    private Integer pageSize;

}
