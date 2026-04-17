package com.sky.filter;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import javax.servlet.*;
import javax.servlet.annotation.WebFilter;
import javax.servlet.http.HttpServletRequest;
import java.io.IOException;

@Component
@WebFilter(urlPatterns = "/*")
@Slf4j
public class RequestLoggingFilter implements Filter {

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest httpRequest = (HttpServletRequest) request;
        String method = httpRequest.getMethod();
        String uri = httpRequest.getRequestURI();
        String queryString = httpRequest.getQueryString();

        log.info("========== 收到请求 ==========");
        log.info("Method: {}", method);
        log.info("URI: {}", uri);
        log.info("QueryString: {}", queryString);
        log.info("Content-Type: {}", httpRequest.getContentType());
        log.info("==============================");

        chain.doFilter(request, response);
    }
}
