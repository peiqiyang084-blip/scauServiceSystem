package com.sky.service.impl;

import com.github.pagehelper.Page;
import com.github.pagehelper.PageHelper;
import com.sky.constant.MessageConstant;
import com.sky.dto.RunnerAuditDTO;
import com.sky.dto.RunnerPageQueryDTO;
import com.sky.dto.RunnerStatusDTO;
import com.sky.entity.Runner;
import com.sky.exception.BaseException;
import com.sky.mapper.RunnerMapper;
import com.sky.result.PageResult;
import com.sky.service.RunnerService;
import com.sky.vo.RunnerVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 跑腿员服务实现类
 */
@Service
@Slf4j
public class RunnerServiceImpl implements RunnerService {

    @Autowired
    private RunnerMapper runnerMapper;

    /**
     * 分页查询跑腿员
     * @param queryDTO
     * @return
     */
    @Override
    public PageResult page(RunnerPageQueryDTO queryDTO) {
        log.info("分页查询跑腿员，查询条件：{}", queryDTO);

        PageHelper.startPage(queryDTO.getPage(), queryDTO.getPageSize());
        Page<RunnerVO> page = runnerMapper.pageQuery(queryDTO);

        return new PageResult(page.getTotal(), page.getResult());
    }

    /**
     * 审核跑腿员
     * @param auditDTO
     */
    @Override
    @Transactional
    public void audit(RunnerAuditDTO auditDTO) {
        log.info("审核跑腿员，审核信息：{}", auditDTO);

        // 验证跑腿员是否存在
        Runner runner = runnerMapper.getById(auditDTO.getId());
        if (runner == null) {
            throw new BaseException(MessageConstant.RUNNER_NOT_FOUND);
        }

        // 验证审核状态
        if (auditDTO.getAuditStatus() != 1 && auditDTO.getAuditStatus() != 2) {
            throw new BaseException("审核状态不正确");
        }

        // 更新审核状态
        runnerMapper.updateAuditStatus(
                auditDTO.getId(),
                auditDTO.getAuditStatus(),
                auditDTO.getRemark()
        );

        log.info("跑腿员审核完成，ID：{}，结果：{}", auditDTO.getId(),
                auditDTO.getAuditStatus() == 1 ? "通过" : "拒绝");
    }

    /**
     * 更新跑腿员状态
     * @param statusDTO
     */
    @Override
    @Transactional
    public void updateStatus(RunnerStatusDTO statusDTO) {
        log.info("更新跑腿员状态，更新信息：{}", statusDTO);

        // 验证跑腿员是否存在
        Runner runner = runnerMapper.getById(statusDTO.getId());
        if (runner == null) {
            throw new BaseException(MessageConstant.RUNNER_NOT_FOUND);
        }

        // 更新账号状态（如果提供了）
        if (statusDTO.getStatus() != null) {
            if (statusDTO.getStatus() != 0 && statusDTO.getStatus() != 1) {
                throw new BaseException("账号状态不正确");
            }
            runnerMapper.updateStatus(statusDTO.getId(), statusDTO.getStatus());
        }

        // 更新可接单状态（如果提供了）
        if (statusDTO.getIsAvailable() != null) {
            Integer available = statusDTO.getIsAvailable() ? 1 : 0;
            runnerMapper.updateIsAvailable(statusDTO.getId(), available);
        }

        log.info("跑腿员状态更新完成，ID：{}", statusDTO.getId());
    }

    /**
     * 根据ID获取跑腿员信息
     * @param id
     * @return
     */
    @Override
    public Runner getById(Long id) {
        log.info("根据ID获取跑腿员信息，ID：{}", id);

        Runner runner = runnerMapper.getById(id);
        if (runner == null) {
            throw new BaseException(MessageConstant.RUNNER_NOT_FOUND);
        }

        return runner;
    }
}
