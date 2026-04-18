package com.sky.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoodsSalesDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    // 商品名称（或服务分类名称）
    private String name;

    // 销量（或订单数量）
    private Integer number;
}
