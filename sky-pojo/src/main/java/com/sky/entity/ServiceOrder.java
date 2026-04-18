package com.sky.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceOrder implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 订单状态：0=待接单 1=已接单/进行中 2=已完成 3=已取消
     */
    public static final Integer PENDING = 0;
    public static final Integer ACCEPTED = 1;
    public static final Integer COMPLETED = 2;
    public static final Integer CANCELLED = 3;

    private Long id;

    //订单号（外卖代取需要填写外卖平台订单号）
    private String orderNo;

    //服务分类 id（1=快递代取，2=外卖代取，3=校园超市代购，4=小吃街代购）
    private Long categoryId;

    //服务费用
    private BigDecimal serviceFee;

    //联系人姓名
    private String contactName;

    //联系电话
    private String phone;

    //宿舍地址
    private String dormitoryAddress;

    //取货地点（外卖所在学校大门/快递点/商店地址）
    private String pickupLocation;

    //备注信息（特殊要求）
    private String remark;

    //服务图片（外卖照片/商品照片等）
    private String image;

    //服务描述
    private String description;

    //订单状态 0=待接单 1=进行中 2=已完成 3=已取消
    private Integer status;

    //跑腿员ID
    private Long runnerId;

    //取消原因
    private String cancelReason;

    //完成时间
    private LocalDateTime completeTime;

    //创建时间
    private LocalDateTime createTime;

    //更新时间
    private LocalDateTime updateTime;

    //创建人（下单用户）
    private Long createUser;

    //修改人（接单人）
    private Long updateUser;

}
