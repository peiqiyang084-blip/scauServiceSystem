package com.sky.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 跑腿员
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Runner implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    private Long userId;

    @JsonProperty("number")
    private String studentNo;

    @JsonProperty("name")
    private String realName;

    private String idCard;

    private String phone;

    private String studentCardPhoto;

    private Integer auditStatus;

    private String auditRemark;

    private BigDecimal balance;

    private Integer totalOrders;

    private BigDecimal rating;

    private Integer status;

    private Integer isAvailable;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;

}
