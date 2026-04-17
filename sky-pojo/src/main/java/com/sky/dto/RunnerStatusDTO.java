package com.sky.dto;

import lombok.Data;

/**
 * 跑腿员状态更新DTO
 */
@Data
public class RunnerStatusDTO {

    //跑腿员ID
    private Long id;

    //账号状态 0=禁用 1=正常
    private Integer status;

    //是否可接单 0=不可接单 1=可接单
    private Boolean isAvailable;
}
