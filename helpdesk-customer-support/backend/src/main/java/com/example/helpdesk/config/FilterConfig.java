package com.example.helpdesk.config;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.*;
@Configuration
public class FilterConfig {
 @Bean FilterRegistrationBean<JwtAuthFilter> jwtFilterRegistration(JwtAuthFilter filter){
  FilterRegistrationBean<JwtAuthFilter> registration=new FilterRegistrationBean<>(filter);
  registration.setEnabled(false);
  return registration;
 }
}
