package com.sky.dto;

import lombok.Data;
/**
 * 创建跑腿员DTO
 */
@Data
public class RunnerCreateDTO {

    /**
     * 编号（前端自动填充）
     */
    private String number;

    /**
     * 姓名
     */
    private String name;

    /**
     * 身份证号
     */
    private String idCard;

    /**
     * 手机号
     */
    private String phone;

}
