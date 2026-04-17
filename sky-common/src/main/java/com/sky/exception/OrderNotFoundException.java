
package com.sky.exception;

/**
 * 订单未找到异常
 */
public class OrderNotFoundException extends BaseException {

    public OrderNotFoundException(String msg) {
        super(msg);
    }

}
